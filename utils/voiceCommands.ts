/**
 * Works out what a child said to the quiz. Whole phrases only: "answer B" has an
 * "a" in it, so looking for letters inside words would always choose A.
 */
export type AnswerLetter = 'A' | 'B' | 'C' | 'D';
export type VoiceCommand = 'next' | 'previous' | 'submit' | 'hint' | 'repeat' | 'stop' | 'unclear' | `select${AnswerLetter}`;

const PHRASES: Record<Exclude<VoiceCommand, 'unclear' | `select${AnswerLetter}`>, readonly string[]> = {
  next: ['next', 'next question', 'next one', 'continue', 'go on', 'skip'],
  previous: ['previous', 'previous question', 'back', 'go back', 'last question'],
  submit: ['submit', 'done', 'finish', 'finished', 'complete', 'check', 'check answer', 'check my answer', 'check it', 'submit answer'],
  hint: ['hint', 'help', 'help me', 'give me a hint', 'i need help', 'need help', 'i need a hint', 'get a hint', 'a hint'],
  repeat: ['repeat', 'repeat question', 'repeat the question', 'say again', 'say it again', 'read again', 'read it again', 'read question', 'read the question', 'read the question again',
    'resume', 'carry on', 'carry on reading', 'keep reading', 'start again'],
  stop: ['stop', 'stop it', 'stop now', 'stop listening', 'stop reading', 'stop talking', 'stop speaking', 'stop the voice', 'be quiet', 'quiet', 'pause', 'wait', 'hold on'],
};
const COMMANDS = new Map(Object.entries(PHRASES).flatMap(([command, phrases]) => phrases.map((phrase) => [phrase, command as VoiceCommand] as const)));

/** How speech recognition writes each letter down. */
const LETTERS: Record<string, AnswerLetter> = {
  a: 'A', ay: 'A', eh: 'A', aye: 'A', b: 'B', be: 'B', bee: 'B', c: 'C', cee: 'C', see: 'C', sea: 'C', d: 'D', de: 'D', dee: 'D',
};
const PLACES: Record<string, AnswerLetter> = { first: 'A', '1st': 'A', second: 'B', '2nd': 'B', third: 'C', '3rd': 'C', fourth: 'D', '4th': 'D' };
const FILLER = /\b(?:please|um+|uh+|er+m?|okay|ok|can you|could you)\b/g;

const letters = Object.keys(LETTERS).join('|');
const places = Object.keys(PLACES).join('|');
/** Words that can come before a choice. "I see" must not count as C, so "I" needs a verb. */
const LEAD_IN = '^(?:(?:no|yes|i (?:think|say|choose|pick|want)|choose|pick|select|go for|go with|it is|its|the|my|final) )*';
const ANSWER = new RegExp([
  `\\b(?:answer|option|letter|number)(?: is)? (${letters})\\b`,
  `${LEAD_IN}(${letters})$`,
  `${LEAD_IN}(${places})(?: (?:one|answer|option))?$`,
].join('|'), 'g');

/** "Not B" and "B is wrong" name an answer without choosing it. */
const NEGATIVE = /\b(?:not|nor|neither|never|without|except|wrong|incorrect|dont|doesnt|didnt|isnt|arent|wasnt|wont|cant|cannot|wouldnt|shouldnt)\b/;
const NAMES_A_CHOICE = new RegExp(`\\b(?:answer|option|letter)\\b|\\b(?:${letters}|${places})(?: (?:one|answer|option))?$`);
/** "B or C", "answer B and answer C" and "answer B C" name two. */
const TWO_CHOICES = new RegExp([
  `\\b(?:${letters}|${places})(?: (?:one|answer|option))? (?:or|and)(?: (?:maybe|perhaps|its|it is|the|answer|option|letter|number))* (?:${letters}|${places})\\b`,
  `\\b(?:answer|option|letter|number)(?: is)? (?:${letters}) (?:${letters})\\b`,
].join('|'));
/** What comes after one of these replaces what came before it. */
const CORRECTION = /\b(?:no|actually|wait|sorry|i mean|make that|change it to|change to)\b/;

const clean = (text: string): string => text.toLowerCase()
  .replace(/['’]/g, '')
  .replace(/[^a-z0-9 ]+/g, ' ')
  .replace(FILLER, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const chosenLetters = (words: string): AnswerLetter[] => [...new Set([...words.matchAll(ANSWER)].map((match) => {
  const said = match.slice(1).find(Boolean)!;
  return LETTERS[said] ?? PLACES[said];
}))];

/**
 * The answer a child chose by voice. A child who changes their mind ("answer A,
 * no, answer C") gets the last one. "Not B" and "B or C" are unclear, so nothing
 * is chosen for them.
 */
export const parseAnswerOption = (text: string): AnswerLetter | 'unclear' | null => {
  const words = clean(text);
  if (NEGATIVE.test(words)) return NAMES_A_CHOICE.test(words) ? 'unclear' : null;
  const parts = words.split(CORRECTION).map((part) => part.trim());
  const last = parts[parts.length - 1];
  if (TWO_CHOICES.test(last)) return 'unclear';
  const chosen = chosenLetters(last);
  if (chosen.length === 1) return chosen[0];
  return chosen.length > 1 || parts.some((part) => chosenLetters(part).length > 0) ? 'unclear' : null;
};

export const detectCommand = (text: string): VoiceCommand | null => {
  const words = clean(text).replace(/^stop(?: stop)+$/, 'stop');
  const command = COMMANDS.get(words);
  if (command) return command;
  const answer = parseAnswerOption(text);
  if (!answer) return null;
  if (answer === 'unclear') return 'unclear';
  return `select${answer}`;
};

/** The browser offers a few guesses at what was said. If any of them is unclear, no answer is chosen. */
export const commandFromGuesses = (guesses: readonly string[]): VoiceCommand | null => {
  const commands = guesses.map(detectCommand);
  return commands.includes('unclear') ? 'unclear' : commands.find(Boolean) ?? null;
};
