import { describe, expect, it } from 'vitest';
import { SUBJECTS } from '../constants';
import { QuestionType, type BankQuestion } from '../types';
import { answerContradictsCalculation } from '../utils/arithmeticCheck';
import { loadQuestionsForSubject } from './questionBank';
import { QUESTION_CORRECTIONS } from './questionCorrections';
import { getQuestionQuarantineReason } from './questionQualityOverrides';

const patches = Object.entries(QUESTION_CORRECTIONS).filter(([, correction]) => correction.patch?.questionType);

describe('question corrections', () => {
  it.each(patches)('%s can be shown and marked', (id, { patch }) => {
    const question = { id, subject: 'Maths', topic: 'Test', ageGroup: [9], difficulty: 'Easy', ...patch } as BankQuestion;
    expect(getQuestionQuarantineReason(question)).toBeNull();
    expect(question.explanation).toBeTruthy();
    if (question.questionType === QuestionType.MultipleChoice) expect(question.options).toHaveLength(4);
  });

  it('fixes the mistakes an outside review found', () => {
    const find = (text: string) => patches.filter(([, { patch }]) => patch!.question!.includes(text)).map(([, { patch }]) => patch!);
    expect(find('3/8 + 5/8')[0].correctAnswer).toBe('1');
    expect(find('is an adverb?')[0].options).not.toContain('Fast');
    expect(find('Why did Sam go to the shop?')[0].question).toContain('no milk left');
    expect(find('What are all deserts like?')[0].correctAnswer).toBe('Very dry');
  });

  it('has no built-in sum with a wrong answer', async () => {
    const questions = await loadQuestionsForSubject('Maths');
    expect(questions.length).toBeGreaterThan(400);
    expect(questions.filter((q) => answerContradictsCalculation(q.question, q.correctAnswer)).map((q) => q.id)).toEqual([]);
  });

  it('never relies on an "All of the above" option, because options are shuffled', async () => {
    const all = (await Promise.all(SUBJECTS.map(({ name }) => loadQuestionsForSubject(name)))).flat();
    expect(all.length).toBeGreaterThan(2000);
    expect(all.filter((q) => q.options.some((option) => /of the above|both a and b/i.test(option))).map((q) => q.id)).toEqual([]);
  });
});
