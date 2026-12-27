import { evaluateCalculation } from '../utils/arithmeticCheck';

/**
 * Checks for AI-written SATs questions, so that a faulty one is dropped before a
 * child sees it. Dropping a sound question costs nothing, because spares are
 * asked for. Keeping a faulty one marks a child wrong unfairly.
 */
export interface CheckableQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
  passage?: string;
}

const plain = (text: string): string => text
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-')
  .toLowerCase().replace(/\s+/g, ' ').trim();

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Words the question puts in quotation marks. Apostrophes inside words are not quotation marks. */
const quotations = (text: string): string[] => [
  ...plain(text).matchAll(/"([^"]+)"|(?<![\w])'((?:[^']|(?<=\w)'(?=\w))+)'(?!\w)/g),
].map((match) => match[1] ?? match[2]);

const quotesMissingText = ({ question, passage }: CheckableQuestion): boolean => {
  if (!passage) return false;
  const text = plain(passage);
  return quotations(question)
    .flatMap((quotation) => quotation.split(/\.{3}|…/))
    .map((part) => part.replace(/^[\s.,;:!?-]+|[\s.,;:!?-]+$/g, ''))
    .some((part) => part && !new RegExp(`(?<!\\w)${escapeRegExp(part)}(?!\\w)`).test(text));
};

/** A colon follows a complete clause: "I need three things: …", not "I need: …". */
const UNFINISHED_BEFORE_COLON = /\b(?:am|is|are|was|were|be|has|have|had|includ(?:e|es|ed|ing)|contain(?:s|ed)?|need(?:s|ed)?|want(?:s|ed)?|buy|bought|bring|brought|like(?:s|d)?|love(?:s|d)?|sell(?:s)?|sold|see|saw|got|get|make|made|pack(?:ed)?|took|take|such as|to|of|with|for|from|and|or|the|a|an)\s*:/i;

const hasDoubtfulColon = ({ question, correctAnswer }: CheckableQuestion): boolean => (
  /\bcolon/i.test(question.replace(/semi-?\s?colons?/gi, '')) && UNFINISHED_BEFORE_COLON.test(correctAnswer)
);

/** The explanation is read out to the child, so it must not show the writer changing its mind. */
const MUDDLED = /\b(?:not quite right|let me|let's re|wait|oops|hmm|recalculat\w*|re-?check\w*|correction|my mistake|i made|carefully regrouping|closest option|none of the (?:options|answers)|should (?:actually|instead) be)\b/i;

const NUMBER = String.raw`£?\d[\d,]*(?:\.\d+)?(?:\/\d+)?`;
const LEFT_SIDE = new RegExp(String.raw`(${NUMBER}(?:\s*[-+−–x×*÷]\s*${NUMBER})+)\s*$`, 'i');
const RIGHT_SIDE = new RegExp(String.raw`^\s*(${NUMBER})(.*)$`, 's');

/** Checks the plain sums in an explanation. Anything it cannot read for certain is left alone. */
const hasWrongSum = (explanation: string): boolean => {
  const sides = explanation.split('=');
  return sides.slice(1).some((right, index) => {
    const left = sides[index].match(LEFT_SIDE);
    const answer = right.match(RIGHT_SIDE);
    if (!left || !answer) return false;
    const before = sides[index].slice(0, left.index);
    // Part of a longer calculation ("10% of 400 + 20"), or an answer that goes on ("3 r 1", "3 and a half").
    if (/(?:[-+−–x×*÷/().\d%²³]|\bof|\bsquared|\bcubed)\s*$/i.test(before.replace(/[.]\s+$/, ''))) return false;
    if (/^\s*(?:r\b|rem|and (?:a|\d)|[-+−–x×*÷/%(\d])/i.test(answer[2])) return false;
    const expected = evaluateCalculation(left[1].replace(/£/g, ''));
    const stated = evaluateCalculation(answer[1].replace('£', ''));
    return Boolean(expected && stated && (expected.n !== stated.n || expected.d !== stated.d));
  });
};

/** Questions are shown as plain text, so nothing can be underlined, bold or pictured. */
const CANNOT_BE_SHOWN = /\b(?:underlin\w+|highlight\w+|in bold|bold(?:ed)? (?:word|part|text)|in italics|italici[sz]ed|(?:the|this) (?:picture|diagram|image|graph|chart|table)|(?:shown|pictured) (?:below|above))\b|\*\S[^*]*\S\*|<\/?[a-z]+>/i;

const AMERICAN = /\b(?:favorite|color|flavor|neighbor|behavior|honor|humor|center|theater|gray|traveled|traveling|jewelry|math|mom)s?\b/i;

/** Says what is wrong with a question, or returns null if nothing was found. */
export const findSATsFault = (question: CheckableQuestion): string | null => {
  const explanation = question.explanation ?? '';
  const shown = [question.question, ...question.options].join('\n');
  if (CANNOT_BE_SHOWN.test(question.question)) return 'refers to something the child cannot see';
  if (AMERICAN.test(shown)) return 'uses American spelling';
  if (quotesMissingText(question)) return 'quotes words that are not in the text';
  if (hasDoubtfulColon(question)) return 'marks a doubtful colon as correct';
  if (MUDDLED.test(explanation)) return 'has a muddled explanation';
  if (hasWrongSum(explanation)) return 'has a wrong sum in its explanation';
  return null;
};

const LETTERS = ['A', 'B', 'C', 'D'];

/** Asks for every question to be answered afresh. The marked answers are left out. */
export const buildBlindCheckPrompt = (questions: CheckableQuestion[]): string => {
  const passage = questions[0]?.passage;
  return `You are checking a Year 6 (age 10-11) practice paper for mistakes before children use it. Work out each question yourself.
${passage ? `\nTEXT:\n${passage}\n` : ''}
QUESTIONS:
${questions.map((q, i) => `${i + 1}. ${q.question}\n${q.options.map((option, n) => `${LETTERS[n]}) ${option}`).join('\n')}`).join('\n\n')}

For every question give its number and brief working. Then judge options A, B, C and D one at a time, as if the others were not there:
- "right": a fair teacher in England would accept it.
- "wrong": no fair teacher would accept it.
- "arguable": a child could defend it. Use this whenever two options mean nearly the same thing. For example, for a synonym of "exhausted", both "fatigued" and "tired" are acceptable.
- If no option is right, or the question is unclear, quotes the text wrongly, or needs something that is not shown, judge every option "wrong".
- Grammar and punctuation follow the national curriculum for England. A colon before a list must follow a complete clause. A semi-colon joins two complete clauses.
- For questions about a text, accept only what the text supports.`;
};

/** Keeps only the questions where the marked answer is judged right and every other option wrong. */
export const keepAgreedQuestions = <T extends CheckableQuestion>(questions: T[], response: unknown): T[] => {
  const answers = (response as { answers?: unknown } | null)?.answers;
  if (!Array.isArray(answers)) return [];
  return questions.filter((question, index) => {
    const matching = answers.filter((answer) => Number(answer?.number) === index + 1);
    return matching.length === 1 && question.options.every((option, n) => (
      matching[0][LETTERS[n]] === (option === question.correctAnswer ? 'right' : 'wrong')
    ));
  });
};
