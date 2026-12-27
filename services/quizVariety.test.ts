import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Difficulty } from '../types';
import { getCurriculumUnits } from '../data/curriculumSequences';

// The online bank is unreachable here, so these quizzes come from the built-in questions alone.
vi.mock('./firebase', () => ({ db: {}, auth: { currentUser: null } }));
vi.mock('firebase/auth', () => ({ getAuth: vi.fn(() => ({ currentUser: null })) }));
vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  where: vi.fn(),
  query: vi.fn(),
  getDocs: vi.fn(async () => { throw new Error('offline'); }),
}));

import { generateQuiz } from './geminiService';

const SUBJECTS = ['Maths', 'English', 'Science', 'History', 'Geography', 'Art', 'Computing', 'Music', 'PE', 'PSHE', 'D&T', 'Religious Education'];

describe('quizzes made from the built-in questions', () => {
  const fetchSpy = vi.fn();
  beforeEach(() => {
    localStorage.clear();
    fetchSpy.mockReset();
    vi.stubGlobal('fetch', fetchSpy);
    for (const method of ['log', 'warn', 'error'] as const) vi.spyOn(console, method).mockImplementation(() => undefined);
  });

  it.each(SUBJECTS)('gives every %s lesson fresh questions each time, without the AI', async (subject) => {
    const problems: string[] = [];
    for (const age of [7, 8, 9, 10]) {
      for (const { title } of getCurriculumUnits(subject, age)) {
        const asked = new Set<string>();
        for (let attempt = 1; attempt <= 4; attempt += 1) {
          const quiz = await generateQuiz(subject, title, Difficulty.Medium, age);
          if (quiz.length !== 10 || new Set(quiz.map(({ question }) => question)).size !== 10) problems.push(`${title}, quiz ${attempt}: ${quiz.length} questions`);
          for (const question of quiz) {
            if (question.options.length > 0 && !question.options.includes(question.correctAnswer)) problems.push(`${title}: no right answer for “${question.question}”`);
            if (!question.explanation) problems.push(`${title}: no explanation for “${question.question}”`);
            if (attempt <= 3) asked.add(question.question);
          }
        }
        if (asked.size < 28) problems.push(`${title}: only ${asked.size} different questions in three quizzes`);
      }
    }
    expect(problems).toEqual([]);
    expect(fetchSpy).not.toHaveBeenCalled();
  }, 30_000);
});
