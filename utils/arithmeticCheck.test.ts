import { describe, expect, it } from 'vitest';
import { answerContradictsCalculation } from './arithmeticCheck';

describe('answerContradictsCalculation', () => {
  it.each([
    ['What is 3/8 + 5/8?', '7/8'],
    ['What is 2 ½ + 3 ⅔?', '5 1/6'],
    ['What is the product of 487 × 23?', '11,261'],
    ['What is the result of (8 × 7) + 9 ÷ 3?', '65'],
    ['Calculate 3,456 + 2,789', '6,235'],
    ['What is 15% of 200?', '35'],
    ['Work out 8,765 - 3,210 = ____', '5,556'],
    ['True or False: 678 + 123 = 801?', 'False'],
    ['12 x 12 = ?', '124'],
  ])('rejects %s with the answer %s', (question, answer) => {
    expect(answerContradictsCalculation(question, answer)).toBe(true);
  });

  it.each([
    ['What is 3/8 + 5/8?', '1'],
    ['What is 1/4 + 1/4?', '2/4'],
    ['What is 1/2 divided by 2?', '1/4'],
    ['What is 0.45 + 0.30?', '0.75'],
    ['4 - 6 × 2 = ?', '-8'],
    ['10 ÷ 2.5 = ?', '4'],
    ['Is 1,274 – 3,562 = -2,288?', 'True'],
    ['What is 5,432 ÷ 16?', '339 remainder 8'],
    ['What is 312 + 485 to the nearest hundred?', '800'],
    ['What is the capital of France?', 'Paris'],
    ['What is 1/2 of 50?', '25'],
  ])('leaves %s with the answer %s alone', (question, answer) => {
    expect(answerContradictsCalculation(question, answer)).toBe(false);
  });

  it('reads calculations written in words', () => {
    expect(answerContradictsCalculation('Calculate 4,826 divided by 14', '344')).toBe(true);
    expect(answerContradictsCalculation('Calculate 4,816 divided by 14', '344')).toBe(false);
    expect(answerContradictsCalculation('Calculate 7,483 divided by 6', '1,247 r 1')).toBe(false);
    expect(answerContradictsCalculation('What is 35 + 15 multiplied by 4?', '95')).toBe(false);
    expect(answerContradictsCalculation('What is 9 times 7?', '64')).toBe(true);
  });
});
