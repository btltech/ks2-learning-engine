import { commit, documentName, firestoreFields, getDocument } from './firebase-admin';

export const AI_REQUESTS_PER_MINUTE = 20;
/** Far above normal use (a quiz takes one or two requests), but stops runaway cost. */
export const AI_REQUESTS_PER_DAY = 200;

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

export interface UsageLimits {
  perMinute: number;
  perDay: number;
}

const AI_LIMITS: UsageLimits = { perMinute: AI_REQUESTS_PER_MINUTE, perDay: AI_REQUESTS_PER_DAY };

export interface AiUsage {
  minuteStart: number;
  minuteCount: number;
  dayStart: number;
  dayCount: number;
}

export type AiUsageDecision =
  | { allowed: true; usage: AiUsage }
  | { allowed: false; reason: 'minute' | 'day'; retryAfterSeconds: number };

export function nextAiUsage(previous: Partial<AiUsage> | null, now: number, limits = AI_LIMITS): AiUsageDecision {
  const dayStart = Math.floor(now / DAY) * DAY;
  const sameDay = previous?.dayStart === dayStart;
  const dayCount = sameDay ? Number(previous?.dayCount) || 0 : 0;
  const lastMinute = Number(previous?.minuteStart) || 0;
  const sameMinute = now - lastMinute < MINUTE;
  const minuteStart = sameMinute ? lastMinute : now;
  const minuteCount = sameMinute ? Number(previous?.minuteCount) || 0 : 0;

  if (dayCount >= limits.perDay) {
    return { allowed: false, reason: 'day', retryAfterSeconds: Math.ceil((dayStart + DAY - now) / 1000) };
  }
  if (minuteCount >= limits.perMinute) {
    return { allowed: false, reason: 'minute', retryAfterSeconds: Math.ceil((minuteStart + MINUTE - now) / 1000) };
  }
  return { allowed: true, usage: { minuteStart, minuteCount: minuteCount + 1, dayStart, dayCount: dayCount + 1 } };
}

/** Count one AI request for a signed-in person. Holds counts only, never what was asked. */
export function countAiRequest(projectId: string, accessToken: string, uid: string, now = Date.now()): Promise<AiUsageDecision> {
  return countUse(projectId, accessToken, `aiUsage/${encodeURIComponent(uid)}`, AI_LIMITS, now);
}

/** Add one to the counts stored at a document path, unless a limit is reached. */
export async function countUse(
  projectId: string, accessToken: string, path: string, limits: UsageLimits, now = Date.now(),
): Promise<AiUsageDecision> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const stored = await getDocument(projectId, accessToken, path);
    const decision = nextAiUsage(stored as Partial<AiUsage> | null, now, limits);
    if (!decision.allowed) return decision;
    try {
      await commit(projectId, accessToken, [{
        update: { name: documentName(projectId, path), fields: firestoreFields({ ...decision.usage }) },
        // Two requests at the same moment cannot both use the same count.
        currentDocument: stored?.__updateTime ? { updateTime: stored.__updateTime } : { exists: false },
      }]);
      return decision;
    } catch (error) {
      const after = await getDocument(projectId, accessToken, path);
      if (after?.__updateTime === stored?.__updateTime) throw error; // a real failure, not a clash
    }
  }
  return { allowed: false, reason: 'minute', retryAfterSeconds: 5 };
}
