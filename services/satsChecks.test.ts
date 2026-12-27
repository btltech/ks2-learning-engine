import { describe, expect, it } from 'vitest';
import { findSATsFault, keepAgreedQuestions } from './satsChecks';

const make = (change: Partial<Parameters<typeof findSATsFault>[0]>) => ({ question: 'What is 2 + 2?', options: ['4', '5', '6', '7'], correctAnswer: '4', ...change });
const passage = 'The wind howled through the skeletal branches of ancient oak trees. “It’s Leo’s map!” she cried. A flock of rooks flew up.';

describe('checks on AI-written SATs questions', () => {
  it('drops a question that misquotes its text', () => {
    expect(findSATsFault(make({ passage, question: "What does the phrase 'skeletons of ancient oak trees' suggest?" }))).toMatch(/quotes/);
    expect(findSATsFault(make({ passage, question: 'What does the word "rook" mean?' }))).toMatch(/quotes/);
  });

  it.each([
    "What does 'skeletal branches' suggest about the trees?", "Why does she say 'It's Leo's map!'?",
    "What does Leo's map show, and why don't the rooks stay?", 'What does ‘skeletal … oak trees’ suggest?', 'What does the word "Howled" tell you?',
  ])('keeps an accurate quotation: %s', (question) => {
    expect(findSATsFault(make({ passage, question }))).toBeNull();
  });

  it('drops a colon question whose marked answer breaks the rule', () => {
    const question = 'Which sentence uses a colon correctly?';
    expect(findSATsFault(make({ question, correctAnswer: 'For the art project you will need: paper, paint, and brushes.' }))).toMatch(/colon/);
    expect(findSATsFault(make({ question, correctAnswer: 'You will need three things: paper, paint and brushes.' }))).toBeNull();
    expect(findSATsFault(make({ question: 'Which sentence uses a semi-colon correctly?', correctAnswer: 'I love reading; he loves sport.' }))).toBeNull();
  });

  it('drops an explanation that changes its mind or has a wrong sum', () => {
    expect(findSATsFault(make({ explanation: '85-14 is not quite right, carefully regrouping gives 70,546.' }))).toMatch(/muddled/);
    expect(findSATsFault(make({ explanation: 'First, 6 x 7 = 48.' }))).toMatch(/wrong sum/);
    expect(findSATsFault(make({ explanation: 'Add them: 1,744 + 8,720 = 10,454.' }))).toMatch(/wrong sum/);
  });

  it.each([
    'Multiply 436 by 4 to get 1,744. Then 1,744 + 8,720 = 10,464.', '6+9=15 (write 5, carry 1). 5+8+1=14.', '7,483 ÷ 6 = 1,247 r 1.', '7/9 - 6/9 = 1/9.',
    '3/8 + 2/8 = 5/8.', '20% + 45% = 65%. 100% - 65% = 35%.', '2 x (10 + 8) = 36.', '10% of 400 + 20 = 60.', 'Two tickets cost 8.50 x 2 = 17.00 pounds.', '36 / 2 = 18 cm.',
    '3 x 4 = 12, so the answer is 12/5 (or 2 and 2/5).', '7 ÷ 2 = 3 and a half.', '5 x 5 = 25 and 3 x 3 x 3 = 27.', '£20 - £4.50 = £15.50.', '15.40 + 3.82 = 19.22.',
  ])('keeps a sound explanation: %s', (explanation) => {
    expect(findSATsFault(make({ explanation }))).toBeNull();
  });

  it('drops a question about something a child cannot see, or with American spelling', () => {
    for (const question of ["Which word class is the underlined word? 'The fierce lion roared.'", "What is 'When it rang, *the children ran*' an example of?", 'What does the chart show?']) {
      expect(findSATsFault(make({ question }))).toMatch(/cannot see/);
    }
    expect(findSATsFault(make({ options: ["The dog's favorite toy.", 'a', 'b', 'c'] }))).toMatch(/American/);
    expect(findSATsFault(make({ question: 'What is 3 * 4 * 2?' }))).toBeNull();
  });

  it('keeps a question only when its marked answer is right and every other option is wrong', () => {
    const agreed = (answers: unknown) => keepAgreedQuestions([make({})], { answers }).length === 1;
    const verdict = { number: 1, A: 'right', B: 'wrong', C: 'wrong', D: 'wrong' };
    expect(agreed([verdict])).toBe(true);
    for (const answers of [[{ ...verdict, B: 'right' }], [{ ...verdict, B: 'arguable' }], [{ ...verdict, A: 'arguable' }], [{ ...verdict, A: 'wrong', B: 'right' }], [{ ...verdict, D: undefined }], [{ ...verdict, number: 2 }], [verdict, verdict], [], undefined, 'A']) {
      expect(agreed(answers)).toBe(false);
    }
  });
});
