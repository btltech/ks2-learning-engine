import { describe, expect, it } from 'vitest';
import { getCurriculumUnits } from '../data/curriculumSequences';
import { getStrandStatus, getStrandUnits } from './curriculumProgress';

const strand = 'Number - multiplication and division';
const maths = getStrandUnits('Maths', strand, 4)[0].units;

describe('curriculum progress', () => {
  it('uses the child\'s real scores for the matching quizzes', () => {
    expect(maths.length).toBeGreaterThan(0);
    expect(getStrandStatus({}, 'Maths', strand, 4)).toBe('not-started');
    expect(getStrandStatus({ Maths: { [maths[0]]: 50 } }, 'Maths', strand, 4)).toBe('in-progress');
    expect(getStrandStatus({ Maths: Object.fromEntries(maths.map((unit) => [unit, 80])) }, 'Maths', strand, 4)).toBe('secure');
    expect(getStrandStatus({ Maths: { 'Something else': 100 } }, 'Maths', strand, 4)).toBe('not-started');
  });

  it('says when the app has no quiz for part of the curriculum', () => {
    expect(getStrandStatus({}, 'English', 'Spoken Language', 5)).toBe('no-quiz');
  });

  it('matches the app\'s own names for subjects and topics', () => {
    expect(getStrandUnits('Design and Technology', 'Technical Knowledge', 4)[0].units.length).toBe(2);
    expect(getStrandUnits('Languages', 'Vocabulary', 3).length).toBeGreaterThan(5);
    expect(getCurriculumUnits('PE', 7).length).toBeGreaterThan(0);
  });
});
