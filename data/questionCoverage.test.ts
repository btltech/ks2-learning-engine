import { describe, expect, it } from 'vitest';
import { loadQuestionsForSubject, getQuestionsForCurriculumUnit } from './questionBank';
import { getCurriculumUnits } from './curriculumSequences';
import { getReviewedQuestions } from './reviewedQuestions';
import { foundationQuestions } from './questions/foundation';
import { Difficulty } from '../types';

const SUBJECTS = ['Maths', 'English', 'Science', 'History', 'Geography', 'Art', 'Computing', 'Music', 'PE', 'PSHE', 'D&T', 'Religious Education'];

describe('built-in question coverage', () => {
  it.each(SUBJECTS)('has a full quiz for every %s topic', async (subject) => {
    for (const age of [7, 8, 9, 10]) {
      for (const unit of getCurriculumUnits(subject, age)) {
        const bank = await getQuestionsForCurriculumUnit(subject, unit.bankTopic, age, Difficulty.Medium, 30, [], unit.title);
        const reviewed = getReviewedQuestions(subject, unit.title, age);
        expect(bank.length + reviewed.length, `${subject}: ${unit.title}`).toBeGreaterThanOrEqual(10);
      }
    }
  });

  it('never asks about an unnamed town or a recording that is not there', async () => {
    const history = await loadQuestionsForSubject('History');
    expect(history.filter((q) => q.topic === 'Local History' && /\b(our|the) town/i.test(q.question))).toEqual([]);
    const languages = await loadQuestionsForSubject('Languages');
    expect(languages.filter((q) => /listen to (the|a) short|audio clip/i.test(q.question))).toEqual([]);
  });

  it('gives new questions unique IDs and four different answers', () => {
    expect(new Set(foundationQuestions.map((q) => q.id)).size).toBe(foundationQuestions.length);
    for (const q of foundationQuestions) expect(new Set(q.options).size, q.id).toBe(4);
  });
});
