// @vitest-environment node
import { generateKeyPairSync, createHash } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { onRequestPost } from './child-session';

const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const env = {
  FIREBASE_PROJECT_ID: 'p',
  FIREBASE_SERVICE_ACCOUNT_JSON: JSON.stringify({
    client_email: 'test@test.iam.gserviceaccount.com',
    private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
  }),
};
const ROOT = 'projects/p/databases/(default)/documents/';
const sha = (text: string) => createHash('sha256').update(text).digest('hex');
const text = (value: string) => ({ stringValue: value });

type Doc = { fields: Record<string, any>; updateTime: string };
let docs: Map<string, Doc>;
let clock = 0;
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

// A small stand-in for the Firestore REST API, including write preconditions.
const firestore = async (input: string | URL | Request, init: RequestInit = {}) => {
  const url = String(input instanceof Request ? input.url : input);
  if (url.includes('oauth2')) return reply(200, { access_token: 'token', expires_in: 3600 });
  const body = init.body ? JSON.parse(String(init.body)) : null;
  if (url.endsWith(':runQuery')) {
    const rows = [...docs].filter(([name]) => name.startsWith('users/')).map(([name, doc]) => ({ document: { name: ROOT + name, ...doc } }));
    const filters = JSON.stringify(body);
    if (filters.includes('parentCode')) return reply(200, rows.filter((row) => row.document.fields.role?.stringValue === 'parent'));
    if (filters.includes('childLoginKeyHash')) return reply(200, [{}]);
    return reply(200, rows.filter((row) => row.document.fields.parentId?.stringValue === 'parent'));
  }
  if (url.endsWith(':commit')) {
    for (const write of body.writes) {
      const name = (write.update?.name || write.delete || write.transform?.document).replace(ROOT, '');
      const wanted = write.currentDocument;
      const existing = docs.get(name);
      if (wanted?.exists === false && existing) return reply(409, { error: { status: 'ALREADY_EXISTS' } });
      if (wanted?.updateTime && wanted.updateTime !== existing?.updateTime) return reply(400, { error: { status: 'FAILED_PRECONDITION' } });
      if (write.update) docs.set(name, { fields: { ...(write.updateMask ? existing?.fields : {}), ...write.update.fields }, updateTime: String(++clock) });
    }
    return reply(200, {});
  }
  const name = decodeURIComponent(url.split('/documents/')[1].split('?')[0]);
  if (init.method === 'DELETE') { docs.delete(name); return reply(200, {}); }
  const doc = docs.get(name);
  return doc ? reply(200, { name: ROOT + name, ...doc }) : reply(404, {});
};

let ip = 0;
const signIn = async (pin: string, name = 'Alice', age = 9) => {
  ip += 1;
  const response = await onRequestPost({
    request: new Request('https://demiwuraks2.co.uk/api/child-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://demiwuraks2.co.uk', 'CF-Connecting-IP': `10.1.${ip >> 8}.${ip & 255}` },
      body: JSON.stringify({ parentCode: 'ABC123', name, age, pin }),
    }),
    env, params: {}, waitUntil: () => {}, passThroughOnException: () => {}, next: async () => new Response(),
  } as any);
  return { status: response.status, body: await response.json() as any };
};

beforeEach(() => {
  vi.useRealTimers();
  const child = (name: string, extra = {}) => ({
    updateTime: '0', fields: { role: text('student'), name: text(name), age: { integerValue: '9' }, parentId: text('parent'), ...extra },
  });
  docs = new Map<string, Doc>([
    ['users/parent', { updateTime: '0', fields: { role: text('parent'), parentCode: text('ABC123') } }],
    ['users/alice', child('Alice', { childPinHash: text(sha('pin:alice:4321')) })],
    ['users/ben', child('Ben', { childPinHash: text(sha('pin:ben:8765')) })],
    ['users/nopin', child('Nopin')],
  ]);
  vi.stubGlobal('fetch', vi.fn(firestore));
});

describe('child sign-in lockout', () => {
  it('signs in with the right PIN and clears earlier wrong tries', async () => {
    expect((await signIn('0000')).status).toBe(400);
    expect([...docs.keys()].some((name) => name.includes('pc_pin_'))).toBe(true);
    const result = await signIn('4321');
    expect(result.status).toBe(200);
    expect(result.body.customToken).toBeTruthy();
    expect([...docs.keys()].some((name) => name.includes('pc_pin_'))).toBe(false);
  });

  it('locks after 8 wrong PINs, whatever age is sent, without locking a sibling', async () => {
    for (let attempt = 0; attempt < 8; attempt += 1) expect((await signIn('0000', 'Alice', 7 + (attempt % 4))).status).toBe(400);
    const locked = await signIn('4321');
    expect(locked.status).toBe(429);
    expect(locked.body.error).toMatch(/wait 15 minutes/);
    expect((await signIn('8765', 'Ben')).status).toBe(200);
  });

  it('opens again after the wait', async () => {
    for (let attempt = 0; attempt < 8; attempt += 1) await signIn('0000');
    vi.useFakeTimers({ now: Date.now() + 16 * 60 * 1000, toFake: ['Date'] });
    expect((await signIn('4321')).status).toBe(200);
  });

  it('checks at most the allowed number of PINs when guesses are sent together', async () => {
    const results = await Promise.all(Array.from({ length: 30 }, (_, index) => signIn(String(1000 + index))));
    const checked = results.filter((result) => result.status === 400).length;
    expect(checked).toBeGreaterThan(0);
    expect(checked).toBeLessThanOrEqual(8);
    expect(results.filter((result) => result.status === 429)).toHaveLength(30 - checked);
  });

  it('never lets the sign-in form choose the PIN for a profile without one', async () => {
    const result = await signIn('1111', 'Nopin');
    expect(result.status).toBe(400);
    expect(result.body.error).toMatch(/needs a PIN/);
    expect(docs.get('users/nopin')?.fields.childPinHash).toBeUndefined();
    expect(docs.get('users/nopin')?.fields.childLoginKeyHash).toBeUndefined();
  });

  it('gives the same answer for a wrong PIN and a wrong name', async () => {
    const wrongPin = await signIn('0000');
    expect(wrongPin.status).toBe(400);
    expect(await signIn('0000', 'Nobody')).toEqual(wrongPin);
  });
});
