import { afterEach, expect, it, vi } from 'vitest';
import { getCurriculumUnits } from '../../data/curriculumSequences';
import { generateLesson, generateQuiz } from '../../services/geminiService';
import { Difficulty, QuestionType } from '../../types';
import { recordedWords } from '../../utils/recordingKey';
import { spokenAnswer } from '../../utils/spokenAnswers';
import { collectTexts, RECORDED_SUBJECTS } from './texts';

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it('lists every word a lesson or quiz can show, so each one gets a recording', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
  vi.spyOn(console, 'log').mockImplementation(() => {});
  const listed = new Set((await collectTexts()).map(({ text }) => recordedWords(text)));
  const missing = new Set<string>();
  for (const subject of RECORDED_SUBJECTS) {
    for (const age of [7, 8, 9, 10]) {
      for (const unit of getCurriculumUnits(subject, age)) {
        const quiz = await generateQuiz(subject, unit.title, Difficulty.Medium, age);
        const shown = quiz.flatMap((question) => [
          question.question, question.correctAnswer, question.explanation,
          ...(question.questionType === QuestionType.TrueFalse ? [] : question.options.map((option) => spokenAnswer(subject, question, String(option)))),
        ]);
        for (const text of [await generateLesson(subject, unit.title, Difficulty.Medium, age), ...shown]) {
          if (text && !listed.has(recordedWords(String(text)))) missing.add(`${unit.title}: ${text}`);
        }
      }
    }
  }
  expect([...missing]).toEqual([]);
}, 30_000);
