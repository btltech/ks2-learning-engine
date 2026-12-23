import { describe, expect, it } from 'vitest';
import { Difficulty, type QuizSession, type UserProfile } from '../types';
import { createProgressBase, hasUnsavedQuizzes, mergeProgress } from './progressSync';

const quiz = (day: number, id = `quiz_${day}`): QuizSession => ({
  id, subject: 'Maths', topic: 'Fractions', difficulty: Difficulty.Medium, score: 80,
  completedAt: `2026-12-${String(day).padStart(2, '0')}T10:00:00.000Z`, timeSpent: 60,
});
const profile = (changes: Partial<UserProfile> = {}): UserProfile => ({
  id: 'child', name: 'Alice', role: 'student', age: 9, avatarConfig: { color: '#000' } as UserProfile['avatarConfig'],
  totalPoints: 100, unlockedItems: [], badges: [], streak: 1, lastLoginDate: '2026-12-01T09:00:00.000Z',
  mastery: { Maths: { Fractions: 50 } }, timeSpentLearning: { Maths: 10 }, quizHistory: [quiz(1)],
  preferredDifficulty: Difficulty.Medium, ...changes,
});
const badge = (id: string) => ({ id, name: id }) as UserProfile['badges'][number];

describe('mergeProgress', () => {
  it('adds what each device earned instead of replacing it', () => {
    const start = profile();
    const base = createProgressBase(start);
    const server = profile({
      totalPoints: 160, quizHistory: [quiz(1), quiz(2)], badges: [badge('tablet')], unlockedItems: ['hat'],
      mastery: { Maths: { Fractions: 90 } }, timeSpentLearning: { Maths: 25 },
    });
    const local = profile({
      totalPoints: 130, quizHistory: [quiz(1), quiz(3)], badges: [badge('laptop')],
      mastery: { Maths: { Fractions: 50, Decimals: 70 } }, timeSpentLearning: { Maths: 14 },
    });
    const merged = mergeProgress(server, local, base);
    expect(merged.totalPoints).toBe(190);
    expect(merged.quizHistory.map((q) => q.id)).toEqual(['quiz_1', 'quiz_2', 'quiz_3']);
    expect(merged.badges.map((b) => b.id)).toEqual(['tablet', 'laptop']);
    expect(merged.unlockedItems).toEqual(['hat']);
    expect(merged.mastery).toEqual({ Maths: { Fractions: 90, Decimals: 70 } });
    expect(merged.timeSpentLearning).toEqual({ Maths: 29 });
  });

  it('gives the same answer when it runs again after saving', () => {
    const base = createProgressBase(profile());
    const merged = { ...profile(), ...mergeProgress(profile({ totalPoints: 160 }), profile({ totalPoints: 130, quizHistory: [quiz(1), quiz(3)] }), base) };
    expect(mergeProgress(merged, merged, createProgressBase(merged))).toEqual(mergeProgress(merged, merged, null));
    expect(mergeProgress(merged, merged, createProgressBase(merged)).totalPoints).toBe(190);
    expect(hasUnsavedQuizzes(merged, createProgressBase(merged))).toBe(false);
  });

  it("keeps a parent's reset, plus only what was earned afterwards", () => {
    const local = profile({ badges: [badge('old')], unlockedItems: ['hat'] });
    const base = createProgressBase(local);
    const reset = profile({ totalPoints: 0, badges: [], streak: 0, mastery: {}, unlockedItems: [] });
    const merged = mergeProgress(reset, { ...local, totalPoints: 120 }, base);
    expect(merged).toMatchObject({ totalPoints: 20, badges: [], unlockedItems: [], mastery: {}, streak: 0 });
  });

  it("keeps a parent's name change and this device's own choices", () => {
    const local = profile();
    const base = createProgressBase(local);
    const merged = mergeProgress(profile({ name: 'Ali' }), { ...local, age: 10 }, base);
    expect(merged).toMatchObject({ name: 'Ali', age: 10 });
  });

  it('uses the server copy for an old cache with nothing new in it', () => {
    const server = profile({ totalPoints: 500, quizHistory: [quiz(1), quiz(2)], timeSpentLearning: { Maths: 60 } });
    expect(mergeProgress(server, profile(), null)).toMatchObject({ totalPoints: 500, timeSpentLearning: { Maths: 60 } });
  });

  it('does not lose points held only on a device that is ahead of the server', () => {
    const local = profile({ totalPoints: 130, quizHistory: [quiz(1), quiz(2)], timeSpentLearning: { Maths: 14 } });
    const merged = mergeProgress(profile(), local, null);
    expect(merged.totalPoints).toBe(130);
    expect(merged.timeSpentLearning).toEqual({ Maths: 14 });
    expect(merged.quizHistory).toHaveLength(2);
  });

  it('copes with missing fields and keeps the newest 200 quizzes', () => {
    const many = Array.from({ length: 210 }, (_, index) => ({ ...quiz(1, `q${index}`), completedAt: new Date(1e12 + index).toISOString() }));
    const merged = mergeProgress({ id: 'child' } as UserProfile, profile({ quizHistory: many }), null);
    expect(merged.quizHistory).toHaveLength(200);
    expect(merged.quizHistory.at(-1)?.id).toBe('q209');
    expect(merged.totalPoints).toBe(100);
  });
});
