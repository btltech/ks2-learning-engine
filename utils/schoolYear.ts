import { YearGroup } from '../types';

interface LearnerYear {
  age?: number;
  year3Start?: number;
}

export const SCHOOL_YEARS = [YearGroup.Year3, YearGroup.Year4, YearGroup.Year5, YearGroup.Year6] as const;

/** English school years start on 1 September, so June 2027 belongs to 2026. */
const academicYear = (now: Date): number => (now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1);

/**
 * A parent picks the school year. We store the September the child started
 * Year 3, so the child moves up on their own every September.
 */
export const year3StartFor = (year: YearGroup, now = new Date()): number => academicYear(now) - (year - YearGroup.Year3);

/** The school year a parent chose, or null when only the child's age is known. */
export const getSchoolYear = (learner: LearnerYear | null | undefined, now = new Date()): YearGroup | null => {
  if (!learner || !Number.isInteger(learner.year3Start)) return null;
  const year = YearGroup.Year3 + academicYear(now) - learner.year3Start!;
  return Math.min(YearGroup.Year6, Math.max(YearGroup.Year3, year));
};

/**
 * The age whose curriculum the child should follow. An eight-year-old can be in
 * Year 3 or Year 4, so the school year wins whenever it is known.
 */
export const getLearningAge = (learner: LearnerYear | null | undefined, now = new Date()): number => {
  const year = getSchoolYear(learner, now);
  return year ? year + 4 : learner?.age || 9;
};
