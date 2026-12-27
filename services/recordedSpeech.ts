// Plays the natural-voice recordings made ahead of time by scripts/voice and served
// by /api/lesson-audio. When some words have no recording, the caller uses its normal voice.
import { recordingKey } from '../utils/recordingKey';

export const RECORDING_URL = '/api/lesson-audio/';
const GAP_MS = 350;
/** A slow connection should not leave a child waiting: use the normal voice instead. */
const START_TIMEOUT_MS = 6000;

let playToken = 0;
let audio: HTMLAudioElement | null = null;
let finishCurrent: ((played: boolean) => void) | null = null;
let gapTimer: ReturnType<typeof setTimeout> | null = null;
let finishGap: (() => void) | null = null;
let paused = false;
let resumeGap: (() => void) | null = null;

// One element is reused, because Safari only lets sound start from an element the child has already started.
const element = (): HTMLAudioElement => {
  if (!audio) audio = new Audio();
  return audio;
};

const playOne = (url: string): Promise<boolean> => new Promise((resolve) => {
  const player = element();
  let started = false;
  const finish = (played: boolean) => {
    if (finishCurrent !== finish) return;
    finishCurrent = null;
    clearTimeout(timer);
    player.onended = player.onerror = player.onplaying = null;
    resolve(played);
  };
  const timer = setTimeout(() => { if (!started && !paused) finish(false); }, START_TIMEOUT_MS);
  finishCurrent = finish;
  player.onplaying = () => { started = true; };
  player.onended = () => finish(true);
  // Once it has started, a dropped connection must not make the normal voice repeat it.
  player.onerror = () => finish(started);
  player.src = url;
  if (!paused) player.play().catch(() => { if (!started && !paused) finish(false); });
});

const gap = (): Promise<void> => new Promise((resolve) => {
  const done = () => { gapTimer = null; finishGap = null; resumeGap = null; resolve(); };
  finishGap = done;
  const start = () => { gapTimer = setTimeout(done, GAP_MS); };
  resumeGap = start;
  if (!paused) start();
});

/**
 * Plays the recording of each text in turn. Resolves to the number of texts dealt
 * with: all of them when everything was played or it was stopped, or fewer when one
 * has no recording, so the caller can say the rest.
 */
export const playRecordings = async (texts: string[]): Promise<number> => {
  if (typeof Audio === 'undefined' || typeof crypto === 'undefined' || !crypto.subtle) return 0;
  stopRecordings();
  const token = playToken;
  for (let index = 0; index < texts.length; index++) {
    const key = await recordingKey(texts[index]);
    if (token !== playToken) return texts.length;
    const played = await playOne(`${RECORDING_URL}${key}`);
    if (token !== playToken) return texts.length;
    if (!played) { silence(); return index; }
    if (index + 1 < texts.length) await gap();
    if (token !== playToken) return texts.length;
  }
  return texts.length;
};

const silence = () => {
  if (!audio) return;
  audio.pause();
  audio.removeAttribute('src');
};

export const stopRecordings = (): void => {
  playToken++;
  paused = false;
  if (gapTimer !== null) clearTimeout(gapTimer);
  finishGap?.();
  silence();
  finishCurrent?.(true);
};

export const pauseRecordings = (): void => {
  if (!finishCurrent && !finishGap) return;
  paused = true;
  if (gapTimer !== null) clearTimeout(gapTimer);
  gapTimer = null;
  audio?.pause();
};

export const resumeRecordings = (): void => {
  if (!paused) return;
  paused = false;
  if (resumeGap) resumeGap();
  else if (finishCurrent) void audio?.play().catch(() => finishCurrent?.(true));
};

/** Lesson markdown as plain sentences, for voices that read text as it is written. */
export const plainWords = (text: string): string => text
  .replace(/^#{1,6} /gm, '')
  .replace(/^\s*[*-] /gm, '')
  .replace(/[*#_`]/g, '')
  .replace(/\s*\n+\s*/g, '. ')
  .replace(/([.!?:])\. /g, '$1 ')
  .trim();
