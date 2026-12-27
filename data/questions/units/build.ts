import { BankQuestion, Difficulty } from '../../../types';

/** [question, correct answer, wrong, wrong, wrong, explanation] */
export type UnitQuestion = readonly [string, string, string, string, string, string];
export type UnitQuestionSet = Record<string, readonly UnitQuestion[]>;

const slug = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

type Unit = { title: string; bankTopic: string; age: number };
type PickDifficulty = (index: number, total: number) => Difficulty;

/** A lesson title taught in two years shares one set, marked as right for both ages. */
const joinRepeatedTitles = (units: readonly Unit[]): { title: string; bankTopic: string; ages: number[] }[] => {
  const joined = new Map<string, { title: string; bankTopic: string; ages: number[] }>();
  for (const { title, bankTopic, age } of units) {
    const known = joined.get(title);
    if (known) known.ages.push(age);
    else joined.set(title, { title, bankTopic, ages: [age] });
  }
  return [...joined.values()];
};

const build = (prefix: string, difficultyOf: PickDifficulty) => (
  subject: string,
  sets: UnitQuestionSet,
  units: readonly Unit[],
): BankQuestion[] => joinRepeatedTitles(units).flatMap(({ title, bankTopic, ages }) => (sets[title] ?? []).map(
  ([question, correctAnswer, a, b, c, explanation], index, all): BankQuestion => ({
    id: `${prefix}-${slug(subject)}-${slug(title)}-${index + 1}`,
    subject,
    topic: bankTopic,
    unit: title,
    ageGroup: [...ages],
    difficulty: difficultyOf(index, all.length),
    question,
    options: [correctAnswer, a, b, c],
    correctAnswer,
    explanation,
  }),
));

/** Questions written for one lesson, stored in the lesson's shared question pool. */
export const buildUnitQuestions = build('unit', (index) => (
  index < 3 ? Difficulty.Easy : index < 7 ? Difficulty.Medium : Difficulty.Hard
));

/** The larger second set: each lesson's list runs from easy to hard, so it is split into thirds. */
export const buildMoreUnitQuestions = build('more', (index, total) => (
  index < total / 3 ? Difficulty.Easy : index < (total * 2) / 3 ? Difficulty.Medium : Difficulty.Hard
));
