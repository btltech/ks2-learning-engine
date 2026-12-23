import type { QuizQuestion } from '../types';

const plain = (value?: string): string => (value ?? '').trim().toLowerCase();

/** Which option is the right answer: matched by its words, then by number, then by letter. -1 if none. */
export const resolveCorrectOptionIndex = (question: QuizQuestion): number => {
  if (!question?.options?.length) return -1;
  const answer = plain(question.correctAnswer);
  if (!answer) return -1;

  const exactMatch = question.options.findIndex((option) => plain(option) === answer);
  if (exactMatch >= 0) return exactMatch;

  const parsedIndex = Number(answer);
  if (!Number.isNaN(parsedIndex)) {
    if (question.options[parsedIndex]) return parsedIndex;
    if (question.options[parsedIndex - 1]) return parsedIndex - 1;
  }

  const letterMatch = answer.match(/^([a-z])/);
  if (letterMatch) {
    const letterIndex = letterMatch[1].charCodeAt(0) - 97;
    if (letterIndex < question.options.length) return letterIndex;
  }

  return -1;
};

/**
 * Live games only have answer buttons, so typed and drawing questions cannot be
 * played there. The Realtime Database also drops their empty option lists.
 */
export const onlyChoiceQuestions = (questions: QuizQuestion[] | null | undefined): QuizQuestion[] =>
  (questions ?? []).filter((question) =>
    (question.options?.length ?? 0) >= 2
    && question.options.some((option) => plain(option) === plain(question.correctAnswer)));
