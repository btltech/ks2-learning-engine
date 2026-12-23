import { act, render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Difficulty, type UserProfile } from '../types';
import { mergeProgress, PROGRESS_BASE_KEY } from '../utils/progressSync';

const api = vi.hoisted(() => ({ fetchOwnProfile: vi.fn(), saveProgress: vi.fn(), signedIn: null as null | ((user: unknown) => Promise<void> | void) }));
vi.mock('firebase/auth', () => ({
  getAuth: () => ({}),
  onAuthStateChanged: (_auth: unknown, callback: (user: unknown) => void) => { api.signedIn = callback; return () => {}; },
}));
vi.mock('../services/leaderboardService', () => ({ leaderboardService: new Proxy({}, { get: () => vi.fn() }) }));
vi.mock('../services/firebaseAuthService', () => ({ firebaseAuthService: { fetchOwnProfile: api.fetchOwnProfile, saveProgress: api.saveProgress, logout: vi.fn() } }));
import { UserProvider, useUser } from './UserContext';

const today = new Date().toISOString();
const quiz = (id: string, completedAt = today) => ({ id, subject: 'Maths', topic: 'Fractions', difficulty: Difficulty.Medium, score: 80, completedAt, timeSpent: 60 });
const profile = (changes: Partial<UserProfile> = {}): UserProfile => ({
  id: 'child', name: 'Alice', role: 'student', age: 9, avatarConfig: { color: '#000' } as UserProfile['avatarConfig'],
  totalPoints: 100, unlockedItems: [], badges: [], streak: 1, lastLoginDate: today, mastery: {}, timeSpentLearning: {},
  quizHistory: [quiz('q1', '2026-01-01T10:00:00.000Z')], preferredDifficulty: Difficulty.Medium, ...changes,
});

let server: UserProfile;
let context: ReturnType<typeof useUser>;
const Probe = () => { context = useUser(); return null; };
const openApp = async () => {
  render(<UserProvider><Probe /></UserProvider>);
  await act(async () => { await api.signedIn?.({ uid: 'child' }); });
};

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  api.fetchOwnProfile.mockImplementation(async () => structuredClone(server));
  api.saveProgress.mockImplementation(async (_id: string, local: UserProfile, base: never) => {
    const merged = mergeProgress(server, local, base);
    server = { ...server, ...merged };
    return structuredClone(merged);
  });
});

describe('progress on a second device', () => {
  it('opening the app with an old cache loads newer progress and saves nothing', async () => {
    server = profile({ totalPoints: 500, quizHistory: [...profile().quizHistory, quiz('q2')] });
    localStorage.setItem('ks2_user', JSON.stringify(profile()));
    await openApp();
    await waitFor(() => expect(context.user?.totalPoints).toBe(500));
    expect(context.user?.quizHistory).toHaveLength(2);
    expect(api.saveProgress).not.toHaveBeenCalled();
  });

  it('a new quiz is added to progress made elsewhere, and game points count once', async () => {
    server = profile();
    localStorage.setItem('ks2_user', JSON.stringify(profile()));
    await openApp();
    await waitFor(() => expect(localStorage.getItem(PROGRESS_BASE_KEY)).toBeTruthy());

    // Another device earns 50, then a game here adds 20 on the server and on screen.
    server = { ...server, totalPoints: 170, quizHistory: [...server.quizHistory, quiz('tablet')] };
    act(() => { context.addPoints(20); context.markPointsSaved(20); });
    act(() => { context.addPoints(30); context.recordQuizSession(quiz('laptop')); });

    await waitFor(() => expect(context.user?.totalPoints).toBe(200));
    expect(server.totalPoints).toBe(200);
    expect(server.quizHistory.map((q) => q.id).sort()).toEqual(['laptop', 'q1', 'tablet']);
    expect(api.saveProgress).toHaveBeenCalledTimes(1);
  });

  it('a quiz finished offline is kept and saved once when the connection returns', async () => {
    server = profile();
    localStorage.setItem('ks2_user', JSON.stringify(profile()));
    api.fetchOwnProfile.mockRejectedValue(new Error('offline'));
    await openApp();
    act(() => { context.addPoints(30); context.recordQuizSession(quiz('offline')); });
    await act(async () => {});
    expect(context.user?.totalPoints).toBe(130);
    expect(api.saveProgress).not.toHaveBeenCalled();

    api.fetchOwnProfile.mockImplementation(async () => structuredClone(server));
    await act(async () => { window.dispatchEvent(new Event('online')); });
    await waitFor(() => expect(server.totalPoints).toBe(130));
    expect(context.user?.totalPoints).toBe(130);
    expect(api.saveProgress).toHaveBeenCalledTimes(1);
  });
});
