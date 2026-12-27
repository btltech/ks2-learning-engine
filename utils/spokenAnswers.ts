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

export const spellAloud = (word: string): string =>
  `${word}: ${[...word].map((letter) => (/[’']/.test(letter) ? 'apostrophe' : letter === '-' ? 'hyphen' : letter.toUpperCase())).join(', ')}`;

interface AnswerSet { question: string; options?: readonly (string | number)[] }

/** An answer as the voice should read it for this question. */
export const spokenAnswer = (subject: string, { question, options = [] }: AnswerSet, answer: string): string =>
  (subject === 'English' && isSpellingChoice(question, options.map(String)) && SINGLE_WORD.test(answer) ? spellAloud(answer) : answer);
