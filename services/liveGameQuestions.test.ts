import { describe, expect, it } from 'vitest';
import { SUBJECTS } from '../constants';
import { getCurriculumUnits } from '../data/curriculumSequences';
import { Difficulty } from '../types';
import { resolveCorrectOptionIndex } from '../utils/choiceQuestions';
import { getLiveGameQuestions, getLiveGameTopics, getMixedGameQuestions } from './liveGameQuestions';

const AGES = [7, 8, 9, 10];
const SCHOOL_SUBJECTS = SUBJECTS.map(({ name }) => name).filter((name) => name !== 'Languages');

describe('checked questions for live games', () => {
  it('has a full ten-question quiz for every topic of every school subject', async () => {
    for (const subject of SCHOOL_SUBJECTS) {
      for (const age of AGES) {
        const topics = await getLiveGameTopics(subject, age, Difficulty.Medium);
        expect(topics.map(({ title }) => title)).toEqual(getCurriculumUnits(subject, age).map(({ title }) => title));
        expect(topics.filter(({ available }) => available < 10), `${subject}, age ${age}`).toEqual([]);
      }
    }
  }, 30_000);

  it('offers only language topics with enough questions, each with its language', async () => {
    const topics = await getLiveGameTopics('Languages', 7, Difficulty.Medium);
    expect(topics).toContainEqual(expect.objectContaining({ subject: 'French', title: 'Greetings and introductions' }));
    expect(topics.some(({ subject }) => subject === 'Korean')).toBe(false);
    expect(topics.every(({ available }) => available >= 5)).toBe(true);
  });

  it('gives the number asked for, with no repeats and an answer among the buttons', async () => {
    const questions = await getLiveGameQuestions('Maths', 'Algebra', Difficulty.Medium, 10, 20);
    expect(questions).toHaveLength(20);
    expect(new Set(questions.map(({ question }) => question)).size).toBe(20);
    expect(questions.every((question) => resolveCorrectOptionIndex(question) >= 0)).toBe(true);
    expect(await getLiveGameQuestions('Maths', 'Not a topic', Difficulty.Medium, 10, 10)).toEqual([]);
  });

  it('mixes a battle across the year group\'s topics', async () => {
    for (const age of AGES) {
      const questions = await getMixedGameQuestions('Maths', Difficulty.Medium, age, 10);
      expect(questions).toHaveLength(10);
      expect(new Set(questions.map((question) => (question as { topic?: string }).topic)).size).toBeGreaterThan(4);
    }
  });
});
