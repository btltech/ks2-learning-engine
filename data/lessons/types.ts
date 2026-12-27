/** A lesson with fixed wording, so every child gets the same checked words and they can be recorded. */
export interface FixedLesson {
  /** "word — meaning" */
  words: readonly string[];
  teach: readonly string[];
  example: readonly string[];
  practice: readonly string[];
  check: string;
}

/** Lessons by year group, then by the title used in curriculumSequences.ts. */
export type SubjectLessons = Record<number, Record<string, FixedLesson>>;
