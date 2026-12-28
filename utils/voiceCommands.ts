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
/**
 * An answer counts only when the whole sentence is a plain choice, such as "I think
 * the answer is B". Anything left over, as in "B maybe C" or "answer A dog", could
 * change what the child meant, so it is unclear. "I see" must not count as C, so
 * "I" needs a verb.
 */
const LEAD_IN = '(?:(?:no|yes|yeah|so|well|hmm|the|my|final|its|it is|thats|that is|definitely|i (?:think|say|choose|pick|want|would like)|id like|(?:ill|i will) (?:have|choose|pick|go with|go for)|im going (?:with|for)|choose|pick|select|go for|go with) )*';
const ENDING = '(?: (?:is (?:right|correct|the answer|my answer)|final answer|and (?:submit|check)|thanks|thank you))?';
const ANSWER = new RegExp(`^${LEAD_IN}(?:(?:(?:answer|option|letter|number|choice)(?: is)? )?(${letters})|(${places})(?: (?:one|answer|option|choice))?)${ENDING}$`);
/** A choice is named somewhere. A lone "a" is usually just a word. */
const MENTION = new RegExp(`\\b(?:answer|option|letter|choice)(?: is)? (?:${letters})\\b|\\b[bcd]\\b|\\b(?:${places}) (?:one|answer|option|choice)\\b`);

/** "Not B" and "B is wrong" name an answer without choosing it. */
const NEGATIVE = /\b(?:not|nor|neither|never|without|except|wrong|incorrect|dont|doesnt|didnt|isnt|arent|wasnt|wont|cant|cannot|wouldnt|shouldnt)\b/;
/** The child has not decided yet. */
const DOUBT = /\b(?:maybe|perhaps|possibly|probably|might|unsure|guess|dunno|no idea|no clue|let me think|need to think|thinking|hang on)\b|^(?:no|nope|nah)$/;
const NAMES_A_CHOICE = new RegExp(`\\b(?:answer|option|letter)\\b|\\b(?:${letters}|${places})(?: (?:one|answer|option))?$`);
/** What comes after one of these replaces what came before it. */
const CORRECTION = /\b(?:no|actually|wait|sorry|i mean|make that|change it to|change to)\b/;

const clean = (text: string): string => text.toLowerCase()
  .replace(/['’]/g, '')
  .replace(/[^a-z0-9 ]+/g, ' ')
  .replace(FILLER, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const chosenLetter = (words: string): AnswerLetter | null => {
  const match = ANSWER.exec(words);
  const said = match?.[1] ?? match?.[2];
  return said ? LETTERS[said] ?? PLACES[said] : null;
};

/**
 * The answer a child chose by voice. A child who changes their mind ("answer A,
 * no, answer C") gets the last one. "Not B", "B or C" and "B maybe C" are unclear,
 * so nothing is chosen for them.
 */
export const parseAnswerOption = (text: string): AnswerLetter | 'unclear' | null => {
  const words = clean(text);
  if (NEGATIVE.test(words)) return NAMES_A_CHOICE.test(words) ? 'unclear' : null;
  const parts = words.split(CORRECTION).map((part) => part.trim());
  const chosen = chosenLetter(parts[parts.length - 1]);
  if (chosen) return chosen;
  return MENTION.test(words) || parts.some((part) => chosenLetter(part)) ? 'unclear' : null;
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

/**
 * The browser offers a few guesses at what was said. They must agree. If one says B
 * and another says D, one says "check" and another says "don't check", or one says B and
 * another says "I'm not sure", nothing happens.
 */
export const commandFromGuesses = (guesses: readonly string[]): VoiceCommand | null => {
  const commands = [...new Set(guesses.map(detectCommand).filter((command) => command !== null))];
  if (commands.length === 0) return null;
  if (commands.length > 1) return commands.includes('stop') ? 'stop' : 'unclear';
  const [command] = commands;
  const changesTheQuiz = command === 'submit' || command === 'next' || command.startsWith('select');
  const doubtful = guesses.map(clean).some((words) => NEGATIVE.test(words) || DOUBT.test(words));
  return changesTheQuiz && doubtful ? 'unclear' : command;
};
