import type { Badge, QuizSession, UserProfile } from '../types';

/**
 * Three-way merge for a learner's progress.
 *
 * A child can use several devices, and each one keeps its own cached profile.
 * Saving that cache as-is lets an old device replace newer progress. Instead we
 * remember what the server held at the last sync (the "base"), and only apply
 * what has changed on this device since then.
 */

export const PROGRESS_BASE_KEY = 'ks2_user_base';
const MAX_QUIZ_HISTORY = 200;

const SCALAR_FIELDS = [
  'name',
  'age',
  'avatarConfig',
  'preferredDifficulty',
  'weeklyGoal',
  'weeklyProgress',
] as const;

type ScalarField = (typeof SCALAR_FIELDS)[number];
type Mastery = UserProfile['mastery'];

export type ProgressFields = Pick<
  UserProfile,
  | ScalarField
  | 'totalPoints'
  | 'unlockedItems'
  | 'badges'
  | 'streak'
  | 'lastLoginDate'
  | 'mastery'
  | 'timeSpentLearning'
  | 'quizHistory'
>;

export interface ProgressBase {
  userId: string;
  scalars: Partial<Record<ScalarField, unknown>>;
  totalPoints: number;
  streak: number;
  lastLoginDate: string;
  mastery: Mastery;
  timeSpentLearning: Record<string, number>;
  badgeIds: string[];
  unlockedItems: string[];
  quizIds: string[];
}

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const number = (value: unknown): number => (typeof value === 'number' && Number.isFinite(value) ? value : 0);
const quizId = (quiz: QuizSession): string => quiz.id || quiz.completedAt;
const time = (value?: string): number => {
  const parsed = value ? Date.parse(value) : NaN;
  return Number.isFinite(parsed) ? parsed : 0;
};

export const createProgressBase = (profile: UserProfile): ProgressBase => ({
  userId: profile.id,
  scalars: Object.fromEntries(
    SCALAR_FIELDS.filter((field) => profile[field] !== undefined).map((field) => [field, profile[field]]),
  ),
  totalPoints: number(profile.totalPoints),
  streak: number(profile.streak),
  lastLoginDate: profile.lastLoginDate || '',
  mastery: profile.mastery || {},
  timeSpentLearning: profile.timeSpentLearning || {},
  badgeIds: (profile.badges || []).map((badge) => badge.id),
  unlockedItems: profile.unlockedItems || [],
  quizIds: (profile.quizHistory || []).map(quizId),
});

export const loadProgressBase = (userId: string): ProgressBase | null => {
  try {
    const parsed = JSON.parse(localStorage.getItem(PROGRESS_BASE_KEY) || 'null') as ProgressBase | null;
    return parsed?.userId === userId && Array.isArray(parsed.quizIds) ? parsed : null;
  } catch {
    return null;
  }
};

export const storeProgressBase = (base: ProgressBase | null): void => {
  try {
    if (base) localStorage.setItem(PROGRESS_BASE_KEY, JSON.stringify(base));
    else localStorage.removeItem(PROGRESS_BASE_KEY);
  } catch {
    // Storage can be full or blocked. The next sync falls back to the no-base merge.
  }
};

/** Quizzes completed on this device that the server has not confirmed. */
export const hasUnsavedQuizzes = (local: UserProfile, base: ProgressBase): boolean => {
  const saved = new Set(base.quizIds);
  return (local.quizHistory || []).some((quiz) => !saved.has(quizId(quiz)));
};

const mergeQuizzes = (server: QuizSession[], local: QuizSession[], baseIds: Set<string>): QuizSession[] => {
  const serverIds = new Set(server.map(quizId));
  const added = local.filter((quiz) => !serverIds.has(quizId(quiz)) && !baseIds.has(quizId(quiz)));
  return [...server, ...added]
    .sort((a, b) => time(a.completedAt) - time(b.completedAt))
    .slice(-MAX_QUIZ_HISTORY);
};

const mergeMastery = (server: Mastery, local: Mastery, base: Mastery): Mastery => {
  const merged: Mastery = Object.fromEntries(Object.entries(server).map(([subject, topics]) => [subject, { ...topics }]));
  for (const [subject, topics] of Object.entries(local)) {
    for (const [topic, score] of Object.entries(topics || {})) {
      if (base[subject]?.[topic] === score) continue;
      merged[subject] = { ...merged[subject], [topic]: score };
    }
  }
  return merged;
};

/**
 * Used once per device: caches written before the base existed. If this device
 * has nothing the server lacks and is behind it, the server copy is used as-is.
 */
const inferBase = (server: UserProfile, local: UserProfile): ProgressBase => {
  const serverQuizzes = server.quizHistory || [];
  const localQuizzes = local.quizHistory || [];
  const serverIds = new Set(serverQuizzes.map(quizId));
  const hasNewQuiz = localQuizzes.some((quiz) => !serverIds.has(quizId(quiz)));
  const lastServer = serverQuizzes.length ? quizId(serverQuizzes[serverQuizzes.length - 1]) : '';
  const lastLocal = localQuizzes.length ? quizId(localQuizzes[localQuizzes.length - 1]) : '';

  if (!hasNewQuiz && lastServer !== lastLocal) return createProgressBase(local);

  // This device is level with or ahead of the server: keep the higher totals.
  const base = createProgressBase(server);
  return {
    ...base,
    totalPoints: Math.min(number(server.totalPoints), number(local.totalPoints)),
    timeSpentLearning: Object.fromEntries(
      Object.entries(local.timeSpentLearning || {}).map(([subject, minutes]) => [
        subject,
        Math.min(number(minutes), number(server.timeSpentLearning?.[subject])),
      ]),
    ),
  };
};

export const mergeProgress = (
  server: UserProfile,
  local: UserProfile,
  knownBase: ProgressBase | null,
): ProgressFields => {
  const base = knownBase ?? inferBase(server, local);

  const scalars = Object.fromEntries(
    SCALAR_FIELDS.map((field) => {
      const changedHere = local[field] !== undefined && !same(local[field], base.scalars[field]);
      return [field, changedHere ? local[field] : server[field] ?? local[field]];
    }).filter(([, value]) => value !== undefined),
  ) as Pick<UserProfile, ScalarField>;

  const timeSpentLearning: Record<string, number> = { ...(server.timeSpentLearning || {}) };
  for (const [subject, minutes] of Object.entries(local.timeSpentLearning || {})) {
    const added = Math.max(0, number(minutes) - number(base.timeSpentLearning[subject]));
    if (added > 0) timeSpentLearning[subject] = number(timeSpentLearning[subject]) + added;
  }

  const serverBadgeIds = new Set((server.badges || []).map((badge) => badge.id));
  const baseBadgeIds = new Set(base.badgeIds);
  const badges: Badge[] = [
    ...(server.badges || []),
    ...(local.badges || []).filter((badge) => !serverBadgeIds.has(badge.id) && !baseBadgeIds.has(badge.id)),
  ];

  const baseItems = new Set(base.unlockedItems);
  const unlockedItems = [
    ...new Set([...(server.unlockedItems || []), ...(local.unlockedItems || []).filter((item) => !baseItems.has(item))]),
  ];

  const localStreak = number(local.streak);
  const serverStreak = number(server.streak);
  let streak = serverStreak;
  if (localStreak !== base.streak) {
    if (serverStreak === base.streak) streak = localStreak;
    else {
      const localDay = (local.lastLoginDate || '').slice(0, 10);
      const serverDay = (server.lastLoginDate || '').slice(0, 10);
      if (localDay === serverDay) streak = Math.max(localStreak, serverStreak);
      else streak = localDay > serverDay ? localStreak : serverStreak;
    }
  }

  return {
    ...scalars,
    totalPoints: Math.max(0, number(server.totalPoints) + number(local.totalPoints) - base.totalPoints),
    unlockedItems,
    badges,
    streak,
    lastLoginDate:
      time(local.lastLoginDate) > time(server.lastLoginDate) ? local.lastLoginDate : server.lastLoginDate || local.lastLoginDate,
    mastery: mergeMastery(server.mastery || {}, local.mastery || {}, base.mastery),
    timeSpentLearning,
    quizHistory: mergeQuizzes(server.quizHistory || [], local.quizHistory || [], new Set(base.quizIds)),
  };
};
