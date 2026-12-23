import { beforeEach, describe, expect, it, vi } from 'vitest';

const usage = vi.hoisted(() => ({ countAiRequest: vi.fn() }));
vi.mock('../../functions-shared/ai-usage', () => usage);
vi.mock('jose', () => ({
  createRemoteJWKSet: () => ({}),
  importPKCS8: async () => ({}),
  jwtVerify: async () => ({ payload: { sub: `child-${Math.random()}` } }),
  SignJWT: class { constructor() { return new Proxy(this, { get: (_t, key, self) => (key === 'sign' ? async () => 'jwt' : () => self) }); } },
}));
import { onRequestPost } from './gemini';

const provider: string[] = [];
const ask = (model?: string) => onRequestPost({
  request: new Request('https://demiwuraks2.co.uk/api/gemini', {
    method: 'POST',
    headers: { Origin: 'https://demiwuraks2.co.uk', Authorization: 'Bearer token' },
    body: JSON.stringify({ model, contents: [{ parts: [{ text: 'Why is the sky blue?' }] }] }),
  }),
  env: { GEMINI_API_KEY: 'k', FIREBASE_PROJECT_ID: 'p', FIREBASE_SERVICE_ACCOUNT_JSON: JSON.stringify({ client_email: 'a@b.c', private_key: 'key' }) },
  params: {}, waitUntil: () => {}, passThroughOnException: () => {}, next: async () => new Response(),
} as any);

beforeEach(() => {
  provider.length = 0;
  usage.countAiRequest.mockReset().mockResolvedValue({ allowed: true });
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    if (String(url).includes('oauth2')) return Response.json({ access_token: 'access' });
    provider.push(String(url).match(/models\/([^:]+)/)?.[1] ?? 'other');
    return Response.json({ candidates: [] });
  }));
});

describe('AI requests', () => {
  it('uses the current model, including for pages opened before the update', async () => {
    expect((await ask()).status).toBe(200);
    expect((await ask('gemini-2.5-flash')).status).toBe(200);
    expect(new Set(provider).size).toBe(1);
    expect(provider[0]).not.toBe('gemini-2.5-flash');
    expect((await ask('some-costly-model')).status).toBe(400);
  });

  it('never reaches the paid service once the limit is used', async () => {
    usage.countAiRequest.mockResolvedValue({ allowed: false, reason: 'day', retryAfterSeconds: 3600 });
    const response = await ask();
    expect(response.status).toBe(429);
    expect(response.headers.get('Retry-After')).toBe('3600');
    expect(provider).toEqual([]);
  });

  it('keeps working if the count cannot be read', async () => {
    usage.countAiRequest.mockRejectedValue(new Error('down'));
    expect((await ask()).status).toBe(200);
  });
});
