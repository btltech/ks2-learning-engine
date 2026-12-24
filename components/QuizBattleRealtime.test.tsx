import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({
  createBattle: vi.fn(), submitAnswer: vi.fn(), leaveBattle: vi.fn(), saveBattleToHistory: vi.fn(),
  generate: vi.fn(), addPoints: vi.fn(), listener: null as null | ((battle: unknown) => void),
}));
vi.mock('../services/realtimeBattleService', () => ({ realtimeBattleService: {
  createBattle: api.createBattle, submitAnswer: api.submitAnswer, leaveBattle: api.leaveBattle,
  saveBattleToHistory: api.saveBattleToHistory, getUserBattleStats: () => ({ totalBattles: 0, wins: 0, losses: 0, winRate: 0 }),
  subscribeToBattle: (_id: string, callback: (battle: unknown) => void) => { api.listener = callback; return () => {}; },
} }));
vi.mock('../services/liveGameQuestions', () => ({ getMixedGameQuestions: api.generate, MIN_GAME_QUESTIONS: 5 }));
vi.mock('../context/UserContext', () => ({ useUser: () => ({ user: { id: 'ada', name: 'Ada', age: 9 }, addPoints: api.addPoints }) }));
import { QuizBattleMode } from './QuizBattleRealtime';

const choice = (n: number) => ({ id: `q${n}`, question: `Question ${n}?`, options: ['Right', 'Wrong'], correctAnswer: 'Right', explanation: '' });
const player = (id: string, name: string, score = 0) => ({ id, name, score, answers: [], currentQuestion: 0, isReady: true, isConnected: true, lastSeen: Date.now() });

const create = async () => {
  const onComplete = vi.fn();
  const onClose = vi.fn();
  render(<QuizBattleMode onClose={onClose} onComplete={onComplete} />);
  fireEvent.click(screen.getByRole('button', { name: /Create Battle/ }));
  await waitFor(() => expect(api.createBattle).toHaveBeenCalledOnce());
  await waitFor(() => expect(api.listener).not.toBeNull());
  return { onComplete, onClose, questions: api.createBattle.mock.calls[0][6] as Array<{ options: string[] }> };
};

beforeEach(() => {
  vi.clearAllMocks();
  api.listener = null;
  api.submitAnswer.mockResolvedValue(undefined);
  api.leaveBattle.mockResolvedValue(undefined);
  api.createBattle.mockImplementation(async (...args: unknown[]) => ({ id: 'b1', battleCode: 'ABC234', status: 'waiting', questions: args[6], host: player('ada', 'Ada') }));
});

describe('quiz battle', () => {
  it('plays ten checked Maths questions for the child\'s age', async () => {
    const chosen = Array.from({ length: 10 }, (_, i) => choice(i));
    api.generate.mockResolvedValue(chosen);
    expect((await create()).questions).toEqual(chosen);
    expect(api.generate).toHaveBeenCalledExactlyOnceWith('Maths', 'Medium', 9, 10);
  });

  it('uses the built-in questions when the bank cannot be loaded', async () => {
    api.generate.mockRejectedValue(new Error('offline'));
    const { questions } = await create();
    expect(questions).toHaveLength(5);
    expect(questions.every((question) => question.options.length === 4)).toBe(true);
  });

  it('does not name a winner until both players have finished', async () => {
    api.generate.mockResolvedValue([1, 2, 3, 4, 5].map(choice));
    const { questions, onComplete } = await create();
    const battle = { id: 'b1', battleCode: 'ABC234', status: 'in_progress', questions, host: player('ada', 'Ada', 100), challenger: player('ben', 'Ben', 20) };
    await act(async () => api.listener?.(battle));
    for (let i = 0; i < questions.length; i++) {
      await act(async () => fireEvent.click(screen.getByRole('button', { name: /Right/ })));
      fireEvent.click(screen.getByRole('button', { name: /Next Question|See Results/ }));
    }
    expect(screen.getByRole('status')).toHaveTextContent('Waiting for Ben to finish');
    expect(screen.queryByText('Victory!')).toBeNull();
    await act(async () => api.listener?.({ ...battle, status: 'completed', challenger: player('ben', 'Ben', 150), winnerId: 'ben' }));
    expect(screen.getByText('Good Fight!')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Back to Learning' }));
    expect(onComplete).toHaveBeenCalledExactlyOnceWith(false, 10);
  });
});
