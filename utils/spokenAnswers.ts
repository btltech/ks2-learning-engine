/**
 * "Hear" and "here" sound the same, and so do "receive" and "recieve". When a
 * question asks a child to choose between spellings, each answer is read out
 * and then spelled: "hear: H, E, A, R".
 */

const SINGLE_WORD = /^\p{L}[\p{L}’'-]*$/u;

const differences = (first: string, second: string): number => {
  let row = Array.from({ length: second.length + 1 }, (_, index) => index);
  for (let i = 1; i <= first.length; i++) {
    const next = [i];
    for (let j = 1; j <= second.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (first[i - 1] === second[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[second.length];
};

/** True when the answers are single words that differ by only a letter or two. */
export const isSpellingChoice = (question: string, options: readonly string[]): boolean => {
  if (options.length < 2 || !options.every((option) => SINGLE_WORD.test(option)) || !options.some((option) => option.length > 3)) return false;
  const words = options.map((option) => option.toLowerCase());
  const alike = words.flatMap((word, index) => words.slice(index + 1).filter((other) => differences(word, other) <= 2)).length;
  return alike >= (/spel|homophone/i.test(question) ? 1 : 3);
};

const letterName = (letter: string): string => (/[’']/.test(letter) ? 'apostrophe' : letter === '-' ? 'hyphen' : letter === ' ' ? 'space' : letter.toUpperCase());
export const spellAloud = (word: string): string => `${word}: ${[...word].map(letterName).join(', ')}`;

/** Words that sound the same, by the first word of each group. */
const SOUND: Record<string, string> = Object.fromEntries([
  ['their', 'there', 'theyre'], ['your', 'youre', 'yore'], ['to', 'too', 'two'], ['hear', 'here'], ['whose', 'whos'], ['passed', 'past'], ['where', 'wear'],
  ['affect', 'effect'], ['weather', 'whether'], ['which', 'witch'], ['right', 'write'], ['new', 'knew'], ['no', 'know'], ['threw', 'through'], ['one', 'won'], ['of', 'off'],
].flatMap((group) => group.map((word) => [word, group[0]])));
const soundOf = (word: string): string => { const plain = word.replace(/[’']/g, ''); return SOUND[plain] ?? plain; };

const MARKS: Record<string, string> = {
  ',': 'comma', ';': 'semi-colon', ':': 'colon', '.': 'full stop', '!': 'exclamation mark', '?': 'question mark', '(': 'open brackets', ')': 'close brackets',
  '–': 'dash', '—': 'dash', '“': 'open speech marks', '”': 'close speech marks',
};
/** Every mark except one inside a number, such as 2.5. */
const MARK = /(?<!\d)[,.]|[,.](?!\d)|[;:!?()–—“”]/g;

/** Curly speech marks show which end is which. */
const curly = (text: string): string => text.replace(/(^|[\s(])"/g, '$1“').replace(/"/g, '”');
const wordsOf = (text: string): string[] => text.toLowerCase().replace(MARK, ' ').split(/[\s-]+/).filter(Boolean);
const withoutMarks = (text: string): string => wordsOf(text).map(soundOf).join('');
const pattern = (text: string, marks: RegExp): string => text.replace(/[\p{L}\p{N}’']+/gu, 'w').replace(marks, '');

const nameMarks = (text: string, keepLast: boolean): string => {
  const last = keepLast ? text.slice(-1) : '';
  const named = text.slice(0, text.length - last.length)
    .replace(MARK, (mark) => `, ${MARKS[mark]}, `)
    .replace(/\s+/g, ' ').replace(/ ,/g, ',').replace(/,(?:,| ,)+/g, ',').replace(/^[, ]+|[, ]+$/g, '');
  return named + last;
};

/**
 * "The cat’s toys" and "The cats’ toys" sound the same too, and so does a
 * sentence with its comma in the wrong place. When two answers cannot be told
 * apart by ear, the marks that differ are named and the words that differ are
 * spelled, one to a line. Returns null when the answers already sound different.
 */
const tellApart = (options: readonly string[], answer: string): string | null => {
  const all = options.map(curly);
  const text = curly(answer);
  const sounds = all.map(withoutMarks);
  if (new Set(sounds).size === sounds.length) return null;

  // "un happy", "un-happy" and "unhappy": short enough to spell in full
  const gaps = (option: string) => option.replace(/[^\s-]+/g, 'w');
  if (all.every((option) => option.split(' ').length <= 3) && new Set(all.map(gaps)).size > 1) return spellAloud(text);

  const differ = (marks: RegExp) => new Set(all.map((option) => pattern(option, marks))).size > 1;
  let main = text;
  if (differ(/[\s-]/g)) main = nameMarks(text, new Set(all.map((option) => option.slice(-1))).size === 1 && /[.!?]$/.test(text));
  if (new Set(all.map((option) => (option.match(/-/g) ?? []).length)).size > 1) main = main.replace(/(?<=\p{L})-(?=\p{L})/gu, ', hyphen, ');

  const others = all.map(wordsOf);
  const lines: string[] = [];
  const plain: string[] = [];
  for (const word of new Set(wordsOf(text))) {
    if (others.every((words) => words.includes(word))) continue;
    const twins = others.flat().filter((other) => other !== word && soundOf(other) === soundOf(word));
    if (/[’']/.test(word) || twins.some((twin) => twin.replace(/[’']/g, '') !== word)) lines.push(spellAloud(word));
    else if (twins.length > 0) plain.push(word);
  }
  if (!lines.length && plain.length) lines.push(plain.length === 1 ? `${plain[0]}, with no apostrophe` : 'no apostrophes');
  return [...(wordsOf(text).length === 1 && lines.length ? [] : [main]), ...lines].join('\n');
};

interface AnswerSet { question: string; options?: readonly (string | number)[] }

/** An answer as the voice should read it for this question. */
export const spokenAnswer = (subject: string, { question, options = [] }: AnswerSet, answer: string): string => {
  if (subject !== 'English') return answer;
  const all = options.map(String);
  if (isSpellingChoice(question, all) && SINGLE_WORD.test(answer)) return spellAloud(answer);
  return tellApart(all, answer) ?? answer;
};
