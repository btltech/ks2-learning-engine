// Records the site's lessons, questions and answers with the Kokoro voice. See docs/RECORDED_VOICE.md.
//   node scripts/voice/record.mjs <list.json> <model folder> <recordings folder> [part] [parts]
// Finished recordings are skipped, so it can be stopped and started again at any time.
import { spawn } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { AutoTokenizer, StyleTextToSpeech2Model, env } from '@huggingface/transformers';
import { KokoroTTS } from 'kokoro-js';
import { SHORT, toPieces } from './say.mjs';

const [list, modelFolder, output] = process.argv.slice(2, 5).map((name) => path.resolve(name));
const part = Number(process.argv[5] ?? 0);
const parts = Number(process.argv[6] ?? 1);
const VOICE = 'bf_emma';
const SPEED = 0.9;
const RATE = 24000;
const LONGEST = 500; // the model drops anything past 510 sounds
const PAUSE = { sentence: 0.2, piece: 0.45, heading: 0.7, letter: 0.14, end: 0.1 };

/**
 * A copy of the model that also gives the length of every sound, so a word can be cut out of a sentence.
 * The added bytes name one more output of the graph: {graph: {output: {name}}}. Nothing else changes.
 */
function modelWithTimings() {
  const folder = path.join(modelFolder, 'v1.0/onnx');
  const file = path.join(folder, 'model_timed_quantized.onnx');
  const original = readFileSync(path.join(folder, 'model_quantized.onnx'));
  if (existsSync(file) && statSync(file).size > original.length) return;
  const field = (tag, bytes) => Buffer.concat([Buffer.from([tag, bytes.length]), bytes]);
  const output = field(0x3a, field(0x62, field(0x0a, Buffer.from(TIMINGS))));
  writeFileSync(`${file}.${process.pid}`, Buffer.concat([original, output]));
  renameSync(`${file}.${process.pid}`, file);
}

const TIMINGS = '/encoder/Clip_output_0';
const TICK = 600; // samples for each step of a length
modelWithTimings();
env.allowRemoteModels = false;
env.localModelPath = `${modelFolder}/`;
const model = await StyleTextToSpeech2Model.from_pretrained('v1.0', {
  model_file_name: 'model_timed',
  dtype: 'q8', device: 'cpu', session_options: { intraOpNumThreads: 1, interOpNumThreads: 1 },
});
const tokenizer = await AutoTokenizer.from_pretrained('v1.0');
class TooLong extends Error {}
let last; // the sounds and lengths of the latest sentence
const speaking = async (inputs) => {
  const result = await model(inputs);
  last = { ids: Array.from(inputs.input_ids.data, Number), lengths: Array.from(result[TIMINGS].data, Number) };
  return result;
};
const tts = new KokoroTTS(speaking, (text) => {
  const tokens = tokenizer(text, { truncation: false });
  if (tokens.input_ids.dims.at(-1) > LONGEST) throw new TooLong();
  return tokens;
});

function halve(text) {
  const middle = text.length / 2;
  const nearest = (pattern) => [...text.matchAll(pattern)].map((match) => match.index + 1)
    .filter((at) => at > text.length * 0.2 && at < text.length * 0.8)
    .sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0];
  const at = nearest(/[;:,](?= )/g) ?? nearest(/ /g);
  if (!at) throw new Error(`Cannot split: ${text.slice(0, 80)}`);
  return [text.slice(0, at).trim(), text.slice(at).trim()];
}

/** The voice leaves up to half a second of silence round short words. Keep a little. */
function trim(sound, keep = 0.06) {
  const loud = 0.008;
  let start = 0;
  let end = sound.length;
  while (start < end && Math.abs(sound[start]) < loud) start++;
  while (end > start && Math.abs(sound[end - 1]) < loud) end--;
  if (start === end) throw new Error('Silent recording');
  const margin = Math.round(keep * RATE);
  return sound.slice(Math.max(0, start - margin), Math.min(sound.length, end + margin * 2));
}

const STOP = 4;
const EARLY = TICK * 3;
/**
 * On its own, a word or two starts and ends with a stray sound: "iron" comes out as "zion".
 * Inside a sentence it is clean, so say it there and cut it out.
 */
async function speakShort(text) {
  const sound = (await tts.generate(`Here is the answer. ${text}. Well done.`, { voice: VOICE, speed: SPEED })).audio;
  const stops = last.ids.flatMap((id, index) => (id === STOP ? [index] : []));
  const [first, final] = [stops[0], stops.at(-2)];
  if (stops.length < 3 || first === final) throw new Error('Could not find the words');
  const startOf = (index) => last.lengths.slice(0, index).reduce((sum, length) => sum + length, 0) * TICK;
  // The sound runs ahead of the lengths. Without this, the first s of "stop" or "six" is cut off.
  const from = quietest(sound, startOf(first) - EARLY - TICK * 2, startOf(first + 2) - EARLY);
  const to = quietest(sound, startOf(final) - TICK * 2, startOf(final + 2) - TICK * 2);
  return fade(sound.slice(from, to));
}

/** The middle of the quietest 20ms between two places. */
function quietest(sound, from, to) {
  const width = Math.round(RATE * 0.02);
  let best = from;
  let least = Infinity;
  for (let start = Math.max(0, from); start + width <= Math.min(sound.length, to); start += width / 4) {
    let energy = 0;
    for (let index = start; index < start + width; index++) energy += sound[index] ** 2;
    if (energy < least) { least = energy; best = start + width / 2; }
  }
  return best;
}

function fade(sound) {
  const length = Math.round(RATE * 0.008);
  for (let index = 0; index < length; index++) {
    sound[index] *= index / length;
    sound[sound.length - 1 - index] *= index / length;
  }
  return sound;
}

async function speak(text) {
  if (!/[\p{L}\p{N}]/u.test(text)) return [];
  if (text.split(' ').length <= SHORT) return [trim(await speakShort(text.replace(/[.]$/, '')))];
  try {
    return [trim((await tts.generate(text, { voice: VOICE, speed: SPEED })).audio)];
  } catch (error) {
    if (!(error instanceof TooLong)) throw error;
    const [first, second] = halve(text);
    return [...await speak(first), ...await speak(second)];
  }
}

const quiet = (seconds) => new Float32Array(Math.round(seconds * RATE));

/** "hear: H, E, A, R", as written by utils/spokenAnswers.ts. */
const SPELLED = /^([^:]+): ((?:[A-Z]|apostrophe|hyphen|space)(?:, (?:[A-Z]|apostrophe|hyphen|space))+)$/;
const letters = new Map();
/** Said in a row, letters blur: "they" comes out as T, H, D, Y. Each one is said alone and reused. */
async function speakLetter(letter) {
  if (!letters.has(letter)) letters.set(letter, trim(await speakShort(letter === 'A' ? 'eigh' : letter), 0.02));
  return letters.get(letter);
}

async function recordSpelling(word, spelling) {
  const sound = [...await speak(toPieces(word)[0].sentences[0]), quiet(PAUSE.piece)];
  for (const letter of spelling.split(', ')) sound.push(await speakLetter(letter), quiet(PAUSE.letter));
  return sound;
}

async function record(text) {
  // An answer such as "The cats’ toys" has the words that matter spelled on the lines after it.
  const lines = text.split('\n');
  if (lines.some((line) => SPELLED.test(line))) {
    const sound = [];
    for (const [index, line] of lines.entries()) {
      if (index) sound.push(quiet(PAUSE.sentence));
      const spelled = line.match(SPELLED);
      sound.push(...(spelled ? await recordSpelling(spelled[1], spelled[2]) : await recordPieces(line)));
    }
    return sound;
  }
  return recordPieces(text);
}

async function recordPieces(text) {
  const sound = [];
  const pieces = toPieces(text);
  for (const [index, piece] of pieces.entries()) {
    if (index) sound.push(quiet(piece.heading ? PAUSE.heading : PAUSE.piece));
    for (const [place, sentence] of piece.sentences.entries()) {
      if (place) sound.push(quiet(PAUSE.sentence));
      sound.push(...await speak(sentence));
    }
  }
  if (!sound.length) throw new Error('Nothing to say');
  return [...sound, quiet(PAUSE.end)];
}

function encode(sound, file) {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', RATE, '-ac', 1, '-i', '-', '-c:a', 'libmp3lame', '-b:a', '40k', '-f', 'mp3', file], { stdio: ['pipe', 'inherit', 'inherit'] });
    ffmpeg.on('error', reject);
    ffmpeg.on('close', (code) => (code ? reject(new Error(`ffmpeg ${code}`)) : resolve()));
    for (const piece of sound) ffmpeg.stdin.write(Buffer.from(piece.buffer, piece.byteOffset, piece.byteLength));
    ffmpeg.stdin.end();
  });
}

const mine = JSON.parse(readFileSync(list, 'utf8')).filter((_, index) => index % parts === part);
let done = 0;
let failed = 0;
for (const { key, kind, text } of mine) {
  const file = path.join(output, key);
  if (existsSync(file)) { done++; continue; }
  mkdirSync(path.dirname(file), { recursive: true });
  try {
    const sound = await record(text);
    const seconds = sound.reduce((sum, piece) => sum + piece.length, 0) / RATE;
    await encode(sound, `${file}.part`);
    renameSync(`${file}.part`, file);
    appendFileSync(path.join(output, `log-${part}.tsv`), [key, kind, seconds.toFixed(2), statSync(file).size, JSON.stringify(text)].join('\t') + '\n');
    done++;
  } catch (error) {
    failed++;
    appendFileSync(path.join(output, 'errors.tsv'), [key, error.message, JSON.stringify(text)].join('\t') + '\n');
  }
  if ((done + failed) % 200 === 0) console.log(`part ${part + 1}: ${done} of ${mine.length} done, ${failed} failed`);
}
console.log(`part ${part + 1} finished: ${done} of ${mine.length} done, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
