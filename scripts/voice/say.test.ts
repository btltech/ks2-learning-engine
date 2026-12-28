import { describe, expect, it } from 'vitest';
import { say, toPieces } from './say.mjs';

describe('words for the recorded voice', () => {
  it.each([
    ['What is 3/10 of 50?', 'What is three tenths of 50?'],
    ['2 ½', '2 and one half'],
    ['5 + ? = 12', '5 plus what number equals 12'],
    ['12 × 5 = ?', '12 times 5 equals what?'],
    ['The film starts at 7:05.', 'The film starts at 7 oh 5.'],
    ['Simplify the ratio 4:6.', 'Simplify the ratio 4 to 6.'],
    ['8 000 + 600', '8,000 plus 600'],
    ['25 L', '25 litres'],
    ['Adding ‑ment makes a noun.', 'Adding ment makes a noun.'],
    [';', 'a semi-colon'],
    ['My uncle ___ a pilot.', 'My uncle blank a pilot.'],
    ['Henry VIII', 'Henry the eighth'],
    ['Put the names in column A.', 'Put the names in column eigh.'],
    ['In AD 43, a large army came.', 'In eigh-D 43, a large army came.'],
    ['Take the motif G, A, G.', 'Take the motif G, eigh, G.'],
    ['A stadium has 8 gates.', 'A stadium has 8 gates.'],
    ['6 cm × 4 cm', '6 centimetres by 4 centimetres'],
    ['34° N', '34 degrees north'],
    ['Is 1,274 – 3,562 = -2,288?', 'Is 1,274 minus 3,562 equals minus 2,288?'],
    ['8 + 6 × (5 – 3)', '8 plus 6 times (5 minus 3)'],
    ['5–3=2', '5 minus 3 equals 2'],
    ['8-2=6', '8 minus 2 equals 6'],
    ['5-8+10=7', '5 minus 8 plus 10 equals 7'],
    ['Tens: 5-8+10=7, hundreds 6-2=4.', 'Tens: 5 minus 8 plus 10 equals 7, hundreds 6 minus 2 equals 4.'],
    ['2-9 needs borrowing, giving 12-9=3.', '2 minus 9 needs borrowing, giving 12 minus 9 equals 3.'],
    ['(8-3)×2=10', '(8 minus 3) times 2 equals 10'],
    ['Work out 9-4+2.', 'Work out 9 minus 4 plus 2.'],
    ['20-8-5=7', '20 minus 8 minus 5 equals 7'],
    ['What is 20-5-3?', 'What is 20 minus 5 minus 3?'],
    ['3.5-1.2=2.3', '3.5 minus 1.2 equals 2.3'],
    ['Ages 7-11 won 3-1.', 'Ages 7-11 won 3-1.'],
    ['Divide by 2: 40 ÷ 2 = 20.', 'Divide by 2: 40 divided by 2 equals 20.'],
    ['Mix it 3 : 2.', 'Mix it 3 to 2.'],
    ['Then he calls 999.', 'Then he calls 9 9 9.'],
    ['Someone answers a 999 call.', 'Someone answers a 9 9 9 call.'],
    ['12-7', '12 minus 7'],
    ['What is 12–7?', 'What is 12 minus 7?'],
    ['How many pairs fit a - b = 3?', 'How many pairs fit a minus b equals 3?'],
    ['Fill in the missing number: 1/3 = ?/12.', 'Fill in the missing number: one third equals how many twelfths.'],
    ['3/? = 1/4', 'three over what number equals one quarter'],
    ['“They left (there, their) bags.”', '“They left there, spelled T, H, E, R, E, or their, spelled T, H, E, I, R, bags.”'],
    ['Choose the right spelling: recieve or receive.', 'Choose the right spelling: R, E, C, I, E, V, E, or R, E, C, E, I, V, E.'],
    ['hear: H, E, A, R', 'hear: H, E, eigh, R'],
    ['MCMXCIX', 'M-C-M-X-C-eye-X'],
    ['IX is 9.', 'I-X is 9.'],
    ['Pinch for 10 to 15 minutes.', 'Pinch for 10 to fif-teen minutes.'],
    ['The war lasted from 1939–1945.', 'The war lasted from 1939 to 1945.'],
  ])('%s', (written, said) => { expect(say(written)).toBe(said); });

  it('splits a lesson into headings, points and sentences', () => {
    expect(toPieces('# Teach\nPlants need light. They make food.\n\n* **Root** — takes in water')).toEqual([
      { heading: true, sentences: ['Teach'] },
      { heading: false, sentences: ['Plants need light', 'They make food'] },
      { heading: false, sentences: ['Root, takes in water'] },
    ]);
  });
});
