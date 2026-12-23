import { afterEach, describe, expect, it, vi } from 'vitest';
import { AI_REQUESTS_PER_DAY, AI_REQUESTS_PER_MINUTE, countAiRequest, nextAiUsage, type AiUsage } from './ai-usage';

const NOW = Date.UTC(2026, 11, 23, 12, 0, 0);

const run = (times: number, start = NOW, step = 0, usage: AiUsage | null = null) => {
  let last;
  for (let i = 0; i < times; i += 1) {
    last = nextAiUsage(usage, start + i * step);
    if (!last.allowed) return last;
    usage = last.usage;
  }
  return last;
};

describe('AI usage limits', () => {
  it('stops after the minute limit and starts again a minute later', () => {
    const full = run(AI_REQUESTS_PER_MINUTE);
    if (!full?.allowed) throw new Error('should be allowed');
    expect(nextAiUsage(full.usage, NOW + 1000)).toMatchObject({ allowed: false, reason: 'minute', retryAfterSeconds: 59 });
    expect(nextAiUsage(full.usage, NOW + 60_000)).toMatchObject({ allowed: true, usage: { minuteCount: 1, dayCount: AI_REQUESTS_PER_MINUTE + 1 } });
  });

  it('stops after the daily limit and starts again the next day', () => {
    const full = run(AI_REQUESTS_PER_DAY, NOW, 61_000);
    if (!full?.allowed) throw new Error('should be allowed');
    expect(nextAiUsage(full.usage, NOW + 11 * 3_600_000)).toMatchObject({ allowed: false, reason: 'day' });
    expect(nextAiUsage(full.usage, NOW + 13 * 3_600_000)).toMatchObject({ allowed: true, usage: { dayCount: 1 } });
  });
});

describe('counting in Firestore', () => {
  afterEach(() => vi.unstubAllGlobals());
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

  it('refuses instead of letting simultaneous requests share one count', async () => {
    let version = 0;
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init?: RequestInit) => {
      if (init?.method === 'POST') { version += 1; return json(400, { error: { message: 'precondition' } }); }
      return json(200, { name: 'x/aiUsage/u', updateTime: `t${version}`, fields: {} });
    }));
    await expect(countAiRequest('p', 't', 'u', NOW)).resolves.toMatchObject({ allowed: false });
  });

  it('reports a real storage failure', async () => {
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init?: RequestInit) =>
      init?.method === 'POST' ? json(500, { error: { message: 'down' } }) : json(404, {})));
    await expect(countAiRequest('p', 't', 'u', NOW)).rejects.toThrow('down');
  });
});
