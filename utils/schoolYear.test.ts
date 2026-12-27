import { describe, expect, it } from 'vitest';
import { getYearGroupForAge } from '../data/curriculumSequences';
import { getLearningAge, getSchoolYear, SCHOOL_YEARS, year3StartFor } from './schoolYear';

const december = new Date(2026, 11, 26);

describe('school year', () => {
  it('teaches an eight-year-old the Year 3 or Year 4 work the parent chose', () => {
    const inYear3 = { age: 8, year3Start: year3StartFor(3, december) };
    const inYear4 = { age: 8, year3Start: year3StartFor(4, december) };
    expect(getYearGroupForAge(getLearningAge(inYear3, december))).toBe(3);
    expect(getYearGroupForAge(getLearningAge(inYear4, december))).toBe(4);
  });

  it.each(SCHOOL_YEARS)('keeps Year %i until the end of August, then moves up', (year) => {
    const child = { age: 9, year3Start: year3StartFor(year, december) };
    expect(getSchoolYear(child, new Date(2027, 7, 31))).toBe(year);
    expect(getSchoolYear(child, new Date(2027, 8, 1))).toBe(Math.min(6, year + 1));
  });

  it('falls back to age when no school year is saved', () => {
    expect(getSchoolYear({ age: 8 }, december)).toBeNull();
    expect(getLearningAge({ age: 8 }, december)).toBe(8);
    expect(getLearningAge(null, december)).toBe(9);
  });
});
