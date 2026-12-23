import { describe, expect, it } from 'vitest';
import type { QuizQuestion } from '../types';
import { onlyChoiceQuestions, resolveCorrectOptionIndex } from './choiceQuestions';

const question = (options: string[] | undefined, correctAnswer: string) =>
  ({ question: 'Q', options, correctAnswer, explanation: '' }) as unknown as QuizQuestion;

describe('questions for live games', () => {
  it('keeps questions with answer choices and drops typed, drawing and unanswerable ones', () => {
    const choice = question(['4', '5'], '5');
    const trueFalse = question(['True', 'False'], 'true');
    expect(onlyChoiceQuestions([
      choice, trueFalse, question([], 'subtracting'), question(undefined, '9'), question(['4', '5'], '6'),
    ])).toEqual([choice, trueFalse]);
    expect(onlyChoiceQuestions([])).toEqual([]);
    expect(onlyChoiceQuestions(undefined)).toEqual([]);
  });

  it('finds the right option by words, number or letter', () => {
    expect(resolveCorrectOptionIndex(question(['Paris', 'London'], ' london '))).toBe(1);
    expect(resolveCorrectOptionIndex(question(['Paris', 'London'], 'B'))).toBe(1);
    expect(resolveCorrectOptionIndex(question(['Paris', 'London'], '0'))).toBe(0);
    expect(resolveCorrectOptionIndex(question([], 'Paris'))).toBe(-1);
  });
});
