/**
 * Works out the answer to plain calculation questions, so that a question whose
 * stored answer is wrong can be rejected before a child sees it. Anything that
 * is not a plain calculation is left alone.
 */

interface Fraction { n: number; d: number }

const UNICODE_FRACTIONS: Record<string, string> = {
  '½': '1/2', '⅓': '1/3', '⅔': '2/3', '¼': '1/4', '¾': '3/4', '⅕': '1/5', '⅖': '2/5', '⅗': '3/5', '⅘': '4/5',
  '⅙': '1/6', '⅚': '5/6', '⅛': '1/8', '⅜': '3/8', '⅝': '5/8', '⅞': '7/8',
};

const NUMBER = String.raw`\d+ \d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?`;

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

const fraction = (n: number, d: number): Fraction | null => {
  if (d === 0 || !Number.isSafeInteger(n) || !Number.isSafeInteger(d)) return null;
  const divisor = (gcd(n, d) || 1) * Math.sign(d);
  return { n: n / divisor, d: d / divisor };
};

const tidy = (value: string): string => value
  .replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g, (symbol) => ` ${UNICODE_FRACTIONS[symbol]}`)
  .replace(/[−–]/g, '-')
  .replace(/(\d),(?=\d{3}(?!\d))/g, '$1')
  .replace(/(\d)\s*[x*]\s*(?=[\d(])/gi, '$1 × ')
  .replace(/\s+/g, ' ')
  .trim();

const readNumber = (value: string): Fraction | null => {
  const mixed = value.match(/^(\d+) (\d+)\/(\d+)$/);
  if (mixed) return fraction(Number(mixed[1]) * Number(mixed[3]) + Number(mixed[2]), Number(mixed[3]));
  const simple = value.match(/^(\d+)\/(\d+)$/);
  if (simple) return fraction(Number(simple[1]), Number(simple[2]));
  const decimal = value.match(/^(\d+)(?:\.(\d+))?$/);
  if (!decimal) return null;
  const places = decimal[2]?.length ?? 0;
  return fraction(Number(decimal[1] + (decimal[2] ?? '')), 10 ** places);
};

const calculate = (left: Fraction, operator: string, right: Fraction): Fraction | null => {
  if (operator === '+') return fraction(left.n * right.d + right.n * left.d, left.d * right.d);
  if (operator === '-') return fraction(left.n * right.d - right.n * left.d, left.d * right.d);
  if (operator === '×') return fraction(left.n * right.n, left.d * right.d);
  return fraction(left.n * right.d, left.d * right.n);
};

/** Evaluates a calculation using the usual order of operations. Returns null if it is not one. */
export const evaluateCalculation = (input: string): Fraction | null => {
  const text = tidy(input);
  const tokens = text.match(new RegExp(`${NUMBER}|[-+×÷()]`, 'g')) ?? [];
  if (tokens.length === 0 || tokens.join('').replace(/ /g, '') !== text.replace(/ /g, '')) return null;

  let position = 0;
  const readValue = (): Fraction | null => {
    const token = tokens[position++];
    if (token === '(') {
      const inside = readSum();
      return tokens[position++] === ')' ? inside : null;
    }
    if (token === '-') {
      const value = readValue();
      return value && fraction(-value.n, value.d);
    }
    return token ? readNumber(token) : null;
  };
  const readChain = (next: () => Fraction | null, operators: string[]): Fraction | null => {
    let total = next();
    while (total && operators.includes(tokens[position])) {
      const operator = tokens[position++];
      const right = next();
      total = right && calculate(total, operator, right);
    }
    return total;
  };
  const readSum = (): Fraction | null => readChain(() => readChain(readValue, ['×', '÷']), ['+', '-']);

  const result = readSum();
  return position === tokens.length ? result : null;
};

const isEqual = (left: Fraction, right: Fraction): boolean => left.n === right.n && left.d === right.d;
const hasOperation = (value: string): boolean => /[+×÷]|\S\s*-\s*\S/.test(tidy(value));

const LEAD_IN = /^(?:what is|what's|calculate|work out|evaluate|find)?:?\s*(?:the (?:exact )?(?:result|value|product|sum|answer)(?: of| to)?:?)?\s*/i;

/**
 * True when the question is a plain calculation, the stored answer is a plain
 * number, and the two disagree.
 */
export const answerContradictsCalculation = (question: string, correctAnswer: string): boolean => {
  if (typeof question !== 'string' || typeof correctAnswer !== 'string') return false;
  const answer = correctAnswer.trim().toLowerCase();

  if (answer === 'true' || answer === 'false') {
    const sides = question.replace(/^\s*true or false\s*[:?]?\s*/i, '').replace(/[?.]\s*$/, '').split('=');
    if (sides.length !== 2 || !hasOperation(sides.join(' '))) return false;
    const [left, right] = sides.map(evaluateCalculation);
    return Boolean(left && right && isEqual(left, right) !== (answer === 'true'));
  }

  const body = question.trim().replace(LEAD_IN, '').replace(/\s*(?:=\s*)?(?:_+|\?)?\s*[?.]?\s*$/, '')
    .replace(/(\d) (?:divided by|shared by) (?=\d)/gi, '$1 ÷ ').replace(/(\d) (?:multiplied by|times) (?=\d)/gi, '$1 × ')
    .replace(/(\d) (?:plus|add) (?=\d)/gi, '$1 + ').replace(/(\d) (?:minus|subtract|take away) (?=\d)/gi, '$1 - ');
  const percentage = body.match(/^(\d+(?:\.\d+)?)% of £?([\d,.]+)$/);
  const calculation = percentage ? `${percentage[1]} ÷ 100 × ${percentage[2]}` : body;
  if (!hasOperation(calculation)) return false;
  const expected = evaluateCalculation(calculation);
  const stored = evaluateCalculation(answer.replace(/^£/, ''));
  return Boolean(expected && stored && !isEqual(expected, stored));
};
