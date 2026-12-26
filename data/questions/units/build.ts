import { BankQuestion, Difficulty } from '../../../types';

/** [question, correct answer, wrong, wrong, wrong, explanation] */
export type UnitQuestion = readonly [string, string, string, string, string, string];
export type UnitQuestionSet = Record<string, readonly UnitQuestion[]>;

const slug = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Questions written for one lesson, stored in the lesson's shared question pool. */
export const buildUnitQuestions = (
  subject: string,
  sets: UnitQuestionSet,
  units: readonly { title: string; bankTopic: string; age: number }[],
): BankQuestion[] => units.flatMap(({ title, bankTopic, age }) => (sets[title] ?? []).map(
  ([question, correctAnswer, a, b, c, explanation], index): BankQuestion => ({
    id: `unit-${slug(subject)}-${slug(title)}-${index + 1}`,
    subject,
    topic: bankTopic,
    unit: title,
    ageGroup: [age],
    difficulty: index < 3 ? Difficulty.Easy : index < 7 ? Difficulty.Medium : Difficulty.Hard,
    question,
    options: [correctAnswer, a, b, c],
    correctAnswer,
    explanation,
  }),
));
