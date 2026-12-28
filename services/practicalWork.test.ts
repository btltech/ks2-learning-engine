import { beforeEach, describe, expect, it } from 'vitest';
import { EMPTY_RECORD, loadPracticalWork, savePracticalWork, type PracticalRecord } from './practicalWork';

const KEY = 'ks2_practical_work';
const YEAR_5 = 'Fractions, decimals and percentages';
const YEAR_6 = 'Calculating with fractions and percentages';
const store = (records: Record<string, PracticalRecord>) => localStorage.setItem(KEY, JSON.stringify(records));
const stored = () => localStorage.getItem(KEY);
const coat = { text: '30% off saves £12, so it is the best offer.', finished: true, ticked: [0, 2] };

beforeEach(() => localStorage.clear());

describe('work saved before the Year 6 fractions lesson was renamed', () => {
  it('moves the coat answer to the coat question, and keeps a copy a Year 5 child can read', () => {
    store({ [`Maths|${YEAR_5}`]: coat });
    expect(loadPracticalWork('Maths', YEAR_6)).toEqual(coat);
    expect(loadPracticalWork('Maths', YEAR_5)).toEqual({ ...EMPTY_RECORD, earlier: coat.text });
  });

  it('loses nothing when the child then answers the new question', () => {
    store({ [`Maths|${YEAR_5}`]: coat, 'Science|Plants': { text: 'My leaf', finished: false, ticked: [] } });
    const answer = { ...loadPracticalWork('Maths', YEAR_5), text: '55%, 60%, 65%' };
    expect(savePracticalWork('Maths', YEAR_5, answer)).toBe(true);
    expect(loadPracticalWork('Maths', YEAR_5)).toMatchObject({ text: '55%, 60%, 65%', earlier: coat.text });
    expect(loadPracticalWork('Maths', YEAR_6)).toEqual(coat);
    expect(loadPracticalWork('Science', 'Plants').text).toBe('My leaf');
  });

  it('leaves an answer to the new question where it is', () => {
    const order = { text: '0.55, 3/5, 65%', finished: true, ticked: [0, 3] };
    store({ [`Maths|${YEAR_5}`]: order });
    expect(loadPracticalWork('Maths', YEAR_5)).toEqual(order);
    expect(loadPracticalWork('Maths', YEAR_6)).toEqual(EMPTY_RECORD);
  });

  it('never replaces a newer coat answer, and still keeps the older one', () => {
    const newer = { text: 'I chose 30% off.', finished: false, ticked: [] };
    store({ [`Maths|${YEAR_5}`]: coat, [`Maths|${YEAR_6}`]: newer });
    expect(loadPracticalWork('Maths', YEAR_6)).toEqual(newer);
    expect(loadPracticalWork('Maths', YEAR_5).earlier).toBe(coat.text);
  });

  it('does not move work saved since the change, whatever it says', () => {
    savePracticalWork('Maths', YEAR_5, { text: 'My coat cost £40', finished: false, ticked: [] });
    expect(loadPracticalWork('Maths', YEAR_5).text).toBe('My coat cost £40');
    expect(loadPracticalWork('Maths', YEAR_6)).toEqual(EMPTY_RECORD);
  });

  it('does not write anything just by looking, and copes with damaged data', () => {
    store({ [`Maths|${YEAR_5}`]: coat });
    const before = stored();
    loadPracticalWork('Maths', YEAR_5);
    expect(stored()).toBe(before);
    localStorage.setItem(KEY, '{"Maths|Fractions, decimals and percentages":null}');
    expect(loadPracticalWork('Maths', YEAR_5)).toEqual(EMPTY_RECORD);
  });
});
