// Turns KS2 lessons, questions and answers into sentences for the recorded voice.
import { splitSentences, toSpeakable } from './speakable.mjs';

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
  'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const PARTS = { 2: ['half', 'halves'], 3: ['third'], 4: ['quarter'], 5: ['fifth'], 6: ['sixth'], 7: ['seventh'], 8: ['eighth'], 9: ['ninth'], 10: ['tenth'],
  11: ['eleventh'], 12: ['twelfth'], 14: ['fourteenth'], 15: ['fifteenth'], 16: ['sixteenth'], 18: ['eighteenth'], 20: ['twentieth'], 24: ['twenty-fourth'], 25: ['twenty-fifth'],
  30: ['thirtieth'], 40: ['fortieth'], 50: ['fiftieth'], 60: ['sixtieth'], 100: ['hundredth'], 1000: ['thousandth'] };
const SIGNS = { '½': '1/2', '¼': '1/4', '¾': '3/4', '⅓': '1/3', '⅔': '2/3', '⅕': '1/5', '⅖': '2/5', '⅗': '3/5', '⅘': '4/5', '⅙': '1/6', '⅚': '5/6', '⅛': '1/8', '⅜': '3/8', '⅝': '5/8', '⅞': '7/8', '⅑': '1/9', '⅒': '1/10' };
const SYMBOLS = { ',': 'a comma', '.': 'a full stop', '?': 'a question mark', '!': 'an exclamation mark', ';': 'a semi-colon', ':': 'a colon', '-': 'a hyphen',
  '–': 'a dash', '—': 'a dash', '…': 'an ellipsis', '...': 'an ellipsis', '\'': 'an apostrophe', '’': 'an apostrophe', '“ ”': 'inverted commas', '“”': 'inverted commas', '""': 'inverted commas', '" "': 'inverted commas',
  '( )': 'brackets', '()': 'brackets', '•': 'a bullet point', '>': 'greater than', '<': 'less than', '=': 'equals', '+': 'plus', '−': 'minus', '×': 'times', '÷': 'divided by', '/': 'a forward slash', '*': 'an asterisk', '#': 'a hash sign', '@': 'an at sign', '&': 'an ampersand', '%': 'a percent sign', '°': 'a degree sign' };
const COMPASS = { N: 'north', S: 'south', E: 'east', W: 'west' };

const number = (digits) => ONES[Number(digits)] ?? digits;

function sayFraction(whole, top, bottom) {
  const name = PARTS[Number(bottom)];
  const part = name
    ? `${number(top)} ${Number(top) === 1 ? name[0] : name[1] ?? `${name[0]}s`}`
    : `${number(top)} over ${number(bottom)}`;
  return whole ? `${whole} and ${part}` : part;
}

/** School wording that the general converter does not know. */
function schoolWords(text) {
  const ratio = /\b(ratio|scale)\b/i.test(text);
  // in a sum, a dash between numbers is a take-away, not a range such as 1939–1945
  const sum = /[=×÷+]/.test(text) ? text
    .replace(/(\d\)?) [-–] (?=\(?\d)/g, '$1 − ')
    // every take-away in a run such as 5-8+10=7 or (8-3)×2
    .replace(/\d[\d,.]*(?:\)?\s?[-–−+×÷*=]\s?\(?\d[\d,.]*)+/g, (run) => (/[+×÷*=]/.test(run) ? run.replace(/(\d\)?)[-–](?=\(?\d)/g, '$1 − ') : run))
    .replace(/(\d)[-–](?=\d+,? (?:needs? )?borrow)/g, '$1 − ') : text;
  let said = sum
    .replace(/\u2011/g, '-')
    .replace(/[\u00a0\u202f\u2009]/g, ' ')
    .replace(/[½¼¾⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞⅑⅒]/g, (sign, at) => `${/\d/.test(sum[at - 1] ?? '') ? ' ' : ''}${SIGNS[sign]}`)
    // numbers written with a space, as in 8 000
    .replace(/(?<![\d,.])(\d{1,3})((?: \d{3})+)(?![\d,.]\d|\d)/g, (_, first, rest) => first + rest.replace(/ /g, ','))
    .replace(/(?:(?<![\d/.,])(\d+) )?(?<![\d/.,])(\d{1,4})\/(\d{1,4})(?![\d/]|\.\d)/g, (_, whole, top, bottom) => sayFraction(whole, top, bottom))
    .replace(/\((−|-)?(\d+), ?(−|-)?(\d+)\)/g, (_, a, x, b, y) => `(${a ? 'minus ' : ''}${x}, ${b ? 'minus ' : ''}${y})`)
    .replace(/(\d)\s?°\s?([NSEW])\b/g, (_, digit, way) => `${digit} degrees ${COMPASS[way]}`)
    .replace(/(\d)°(?=[ -](?:angle|turn|corner|rotation|bend|clockwise|anticlockwise))/g, '$1 degree')
    .replace(/(\d+)\s?[Ll]\b(?!['’])/g, (_, digits) => `${digits} ${digits === '1' ? 'litre' : 'litres'}`)
    // a letter in a sum, as in a - b = 3
    .replace(/(?<![\p{L}\d])(\d*[a-z]|\d[\d,.]*) [-–] (?=(?:\d*[a-z]|\d[\d,.]*)(?![\p{L}\d]))/gu, (found, first, at, whole) => (/[=×÷+?]/.test(whole) ? `${first} − ` : found))
    // a sum on its own, or one to work out, as in 12-7
    .replace(/^[\d\s,.()+−×÷–-]+$/, (all) => all.replace(/(\d\)?)\s?[-–]\s?(?=\(?\d)/g, '$1 − '))
    .replace(/\b(what is|work out|calculate|find) ((?:\d[\d,.]*\s?[-–]\s?)+)(?=\d[\d,.]*(?:[.?]|$))/gi, (_, start, run) => `${start} ${run.replace(/\s?[-–]\s?/g, ' − ')}`)
    // a missing part of a fraction
    .replace(/(?:\?|□|_{2,})\s?\/\s?(\d{1,4})(?!\d)/g, (_, bottom) => { const name = PARTS[Number(bottom)]; return name ? `how many ${name[1] ?? `${name[0]}s`}` : `what number over ${number(bottom)}`; })
    .replace(/(?<![\d/.,])(\d{1,4})\s?\/\s?(?:\?|□|_{2,})/g, (_, top) => `${number(top)} over what number`)
    // a missing number in a sum
    .replace(/=\s*(?:\?|□|_{2,})(?=\s|$|[.,;])\??/g, '= what?')
    .replace(/(^|[\s(])(?:\?|□)(?=\s*[+\-−–×÷*/=])/g, '$1what number')
    .replace(/([+−×÷*]\s*)(?:\?|□)/g, '$1what number')
    .replace(/□/g, ' blank ')
    // the voice says "15 minutes" like "50 minutes" after these words
    .replace(/\b(to|than|and) 15 (?=minutes\b)/g, '$1 fif-teen ')
    // word parts, as in un- and -ment
    .replace(/(^|[\s‘'"“(])[-–](?=[a-z]{2,}\b)/g, '$1')
    .replace(/\b([a-z]{2,})-(?=[’'"”),.\s]|$)/g, '$1');
  if (!ratio) {
    said = said
      .replace(/\b([ap])\.m\.(?=\s+[A-Z]|$)/g, '$1m.')
      .replace(/\b([01]?\d|2[0-3]):([0-5]\d)\b(?!:)(\s?[ap]\.?m\b)?/g, (_, hours, minutes, half = '') => {
        const hour = Number(hours);
        if (minutes === '00') {
          if (half) return `${hour}${half}`;
          return hour === 0 ? 'midnight' : hour > 12 ? `${hour} hundred hours` : `${hour} o’clock`;
        }
        return `${hour === 0 ? 'zero' : hour} ${minutes[0] === '0' ? `oh ${minutes[1]}` : minutes}${half}`;
      });
  }
  return said;
}

const spelled = (word) => word.toUpperCase().split('').join(', ');
/** "(passed, past)" and "recieve or receive" sound the same, so each word is spelled out. */
const spellingChoices = (text) => text
  .replace(/(?<=“[^”]*)\(([a-z’]{3,}), ([a-z’]{3,})\)/g, (_, first, second) => `${first}, spelled ${spelled(first)}, or ${second}, spelled ${spelled(second)},`)
  .replace(/(spelling: )([a-z]{3,}) or ([a-z]{3,})\b/g, (_, start, first, second) => `${start}${spelled(first)}, or ${spelled(second)}`)
  // letters written out in a lesson, as in i, b, l, e
  .replace(/(?<![\p{L}’])(?:[a-z], ){2,}[a-z](?![\p{L}’])/gu, (letters) => letters.toUpperCase());

/** Letters that are being taught as Roman numerals are read one at a time, not as a number. */
const romanLetters = (text) => (/\bRoman numeral/i.test(text) || /\b[IVXLCDM]{2,} (?:is|stands? for) \d/.test(text) || /^[IVXLCDM]{2,}$/.test(text)
  || /\b(?=[IVXLCDM]*[MCLD])(?=[IVXLCDM]{4,}\b)[IVXLCDM]+\b/.test(text)
  ? text.replace(/\b[IVXLCDM]{2,}\b/g, (letters) => letters.split('').join(' ')) : text);

/** One question, answer, explanation or line of a lesson, as the voice should say it. */
/** The voice reads the letter A as the word "a", so "column A" sounds like "column uh". "Eigh" sounds like the letter. */
const letterA = (text) => text
  .replace(/\b[A-Z](?: [A-Z]\b(?!-))+(?!['’])/g, (run) => run.replace(/ /g, '-').replace(/\bA\b/g, 'eigh').replace(/(?<=-)I\b/g, 'eye'))
  .replace(/(?<=[\p{L}\d] )A\b(?!['’]| [A-Z][a-z])/gu, 'eigh')
  .replace(/\b[A-Z](?:, (?:[A-Z]|apostrophe|hyphen|space)\b(?!['’]))+/g, (run) => run.replace(/\bA\b/g, 'eigh'))
  .replace(/\bA(?=, [A-G]\b)|(?<=\b[A-G],? (?:and |or )?)A\b(?=[,.;]|$)|^A$|^a$/g, 'eigh');

export function say(text) {
  const plain = String(text ?? '').trim();
  if (SYMBOLS[plain]) return SYMBOLS[plain];
  return letterA(toSpeakable(romanLetters(spellingChoices(schoolWords(plain))))
    .replace(/\bC A D\b/g, 'cad')
    .replace(/\bP E G I\b/g, 'Peggy')
    .replace(/(metres?|kilometres?) times (?=\d)/g, '$1 by '));
}

const withStop = (text) => (/[.!?:]["”’)]?$/.test(text) ? text : `${text}.`);

/** Phrases of up to this many words are recorded inside a sentence. See record.mjs. */
export const SHORT = 5;
const ending = (text) => (text.split(' ').length <= SHORT ? text.replace(/(?<=[\p{L}\p{N}])[.]$/u, '') : withStop(text));

/** Text or a lesson in markdown -> pieces in order, each with the sentences to say. */
export function toPieces(text) {
  return String(text).split('\n').map((line) => {
    const heading = /^#{1,6} /.test(line);
    const words = say(line.replace(/^#{1,6} |^\s*[*-] /, ''));
    return { heading, sentences: words ? splitSentences(withStop(words)).map(ending) : [] };
  }).filter((piece) => piece.sentences.length > 0);
}
