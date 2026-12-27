/**
 * Works out what a child said to the quiz. Whole phrases only: "answer B" has an
 * "a" in it, so looking for letters inside words would always choose A.
 */
export type AnswerLetter = 'A' | 'B' | 'C' | 'D';
export type VoiceCommand = 'next' | 'previous' | 'submit' | 'hint' | 'repeat' | 'pause' | 'resume' | `select${AnswerLetter}`;

const PHRASES: Record<Exclude<VoiceCommand, `select${AnswerLetter}`>, readonly string[]> = {
  next: ['next', 'next question', 'next one', 'continue', 'go on', 'skip'],
  previous: ['previous', 'previous question', 'back', 'go back', 'last question'],
  submit: ['submit', 'done', 'finish', 'finished', 'complete', 'check', 'check answer', 'check my answer', 'check it', 'submit answer'],
  hint: ['hint', 'help', 'help me', 'give me a hint', 'i need help', 'need help', 'i need a hint', 'get a hint', 'a hint'],
  repeat: ['repeat', 'repeat question', 'repeat the question', 'say again', 'say it again', 'read again', 'read it again', 'read question', 'read the question', 'read the question again'],
  pause: ['pause', 'wait', 'hold on', 'stop'],
  resume: ['resume', 'go'],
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

const clean = (text: string): string => text.toLowerCase()
  .replace(/['’]/g, '')
  .replace(/[^a-z0-9 ]+/g, ' ')
  .replace(FILLER, ' ')
  .replace(/\s+/g, ' ')
  .trim();

/** The answer a child chose by voice. If they changed their mind, the last one counts. */
export const parseAnswerOption = (text: string): AnswerLetter | null => {
  const last = [...clean(text).matchAll(ANSWER)].pop();
  const said = last?.slice(1).find(Boolean);
  return said ? LETTERS[said] ?? PLACES[said] : null;
};

export const detectCommand = (text: string): VoiceCommand | null => {
  const command = COMMANDS.get(clean(text));
  if (command) return command;
  const answer = parseAnswerOption(text);
  return answer ? `select${answer}` : null;
};
