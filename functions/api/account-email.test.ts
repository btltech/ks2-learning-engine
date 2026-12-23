import { beforeEach, describe, expect, it, vi } from 'vitest';

const usage = vi.hoisted(() => ({ countUse: vi.fn() }));
vi.mock('../../functions-shared/ai-usage', () => usage);
vi.mock('jose', () => ({
  createRemoteJWKSet: () => ({}),
  importPKCS8: async () => ({}),
  jwtVerify: async (token: string) => {
    if (token !== 'good') throw new Error('bad token');
    return { payload: { sub: 'parent-1', email: 'Parent@Example.com' } };
  },
  SignJWT: class { constructor() { return new Proxy(this, { get: (_t, key, self) => (key === 'sign' ? async () => 'jwt' : () => self) }); } },
}));
import { onRequestPost } from './account-email';

const ENV = { RESEND_API_KEY: 'key', FIREBASE_PROJECT_ID: 'p', FIREBASE_SERVICE_ACCOUNT_JSON: JSON.stringify({ client_email: 'a@b.c', private_key: 'secret' }) };
let sent: any[];
let firebase: any[];
let resendStatus: number;
let accountExists: boolean;
let status: Record<string, any> | null;

async function ask(body: unknown, { env = ENV as Record<string, string>, token = 'good', origin = 'https://demiwuraks2.co.uk' } = {}) {
  const background: Promise<unknown>[] = [];
  const response = await onRequestPost({
    request: new Request('https://demiwuraks2.co.uk/api/account-email', {
      method: 'POST', headers: { Origin: origin, Authorization: `Bearer ${token}`, 'CF-Connecting-IP': '203.0.113.9' }, body: JSON.stringify(body),
    }),
    env, waitUntil: (promise) => { background.push(promise); },
  });
  await Promise.all(background);
  return response;
}

beforeEach(() => {
  sent = []; firebase = []; resendStatus = 200; accountExists = true; status = { ok: { booleanValue: true } };
  usage.countUse.mockReset().mockResolvedValue({ allowed: true });
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit) => {
    if (url.includes('oauth2')) return Response.json({ access_token: 'access' });
    if (url.includes('firestore')) {
      if (init.method !== 'POST') {
        return status ? Response.json({ name: 'x/resend-status', fields: status }) : new Response('{}', { status: 404 });
      }
      status = JSON.parse(String(init.body)).writes[0].update.fields;
      return Response.json({});
    }
    const body = JSON.parse(String(init.body));
    if (url.includes('resend.com')) {
      sent.push(body);
      return Response.json({ message: resendStatus === 200 ? '' : 'The demiwuraks2.co.uk domain is not verified.' }, { status: resendStatus });
    }
    firebase.push(body);
    if (!accountExists) return Response.json({ error: { message: 'EMAIL_NOT_FOUND' } }, { status: 400 });
    return Response.json({ oobLink: 'https://p.firebaseapp.com/__/auth/action?mode=x&oobCode=abc-123&apiKey=k' });
  }));
});

describe('account emails', () => {
  it('sends the confirmation only to the signed-in address, with a link to our own site', async () => {
    const response = await ask({ type: 'verify', email: 'someone-else@example.com' });
    expect(response.status).toBe(200);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ from: 'DemiWura <noreply@demiwuraks2.co.uk>', to: ['parent@example.com'], subject: 'Confirm your email for DemiWura' });
    expect(sent[0].text).toContain('https://demiwuraks2.co.uk/account-action?mode=verifyEmail&oobCode=abc-123');
    expect(sent[0].html).toContain('mode=verifyEmail&amp;oobCode=abc-123');
    expect(sent[0].html).not.toContain('firebaseapp');
  });

  it('refuses strangers, other sites and unknown requests', async () => {
    expect((await ask({ type: 'verify' }, { token: 'forged' })).status).toBe(401);
    expect((await ask({ type: 'verify' }, { origin: 'https://example.com' })).status).toBe(403);
    expect((await ask({ type: 'other' })).status).toBe(400);
    expect((await ask({ type: 'reset', email: 'not an address' })).status).toBe(400);
    expect(sent).toEqual([]);
  });

  it('gives the same answer whether or not an address has an account', async () => {
    const known = await ask({ type: 'reset', email: 'parent@example.com' });
    expect(sent[0]).toMatchObject({ to: ['parent@example.com'], subject: 'Choose a new DemiWura password' });
    accountExists = false;
    const unknown = await ask({ type: 'reset', email: 'nobody@example.com' });
    expect(unknown.status).toBe(known.status);
    expect(await unknown.text()).toBe(await known.text());
    expect(sent).toHaveLength(1);
  });

  it('stops at the limit without storing the address', async () => {
    usage.countUse.mockResolvedValue({ allowed: false, reason: 'minute', retryAfterSeconds: 42 });
    const response = await ask({ type: 'reset', email: 'parent@example.com' });
    expect(response.status).toBe(429);
    expect(response.headers.get('Retry-After')).toBe('42');
    expect(usage.countUse.mock.calls[0][2]).toMatch(/^emailLimits\/[0-9a-f]{64}$/);
    expect(firebase).toEqual([]);
  });

  it('lets Firebase take over when Resend is missing or failing', async () => {
    expect((await ask({ type: 'verify' }, { env: { ...ENV, RESEND_API_KEY: '' } })).status).toBe(503);
    resendStatus = 403;
    expect((await ask({ type: 'verify' })).status).toBe(502);
    firebase = [];
    status = { ok: { booleanValue: true } };
    expect((await ask({ type: 'reset', email: 'parent@example.com' })).status).toBe(200);
    expect(firebase.map((body) => body.returnOobLink)).toEqual([true, false]);
  });

  it('never makes a Firebase link while Resend is not working, so the Firebase email still arrives', async () => {
    status = null;
    resendStatus = 403;
    for (const type of ['verify', 'reset']) {
      const response = await ask({ type, email: 'parent@example.com' });
      expect(response.status).toBe(503);
      expect(await response.json()).toMatchObject({ reason: 'domain-not-verified' });
    }
    expect(firebase).toEqual([]);
    expect(usage.countUse).not.toHaveBeenCalled();
    expect(sent.map((message) => message.to)).toEqual([['delivered@resend.dev']]); // one check, then remembered
  });

  it('starts using Resend by itself once it works', async () => {
    status = { ok: { booleanValue: false }, reason: { stringValue: 'other' }, checkedAt: { integerValue: String(Date.now() - 6 * 60_000) } };
    expect((await ask({ type: 'verify' })).status).toBe(200);
    expect(sent.map((message) => message.to)).toEqual([['delivered@resend.dev'], ['parent@example.com']]);
    expect((await ask({ type: 'verify' })).status).toBe(200);
    expect(sent).toHaveLength(3);
  });

  it('goes straight to Firebase after a failed send', async () => {
    resendStatus = 500;
    expect((await ask({ type: 'verify' })).status).toBe(502);
    firebase = [];
    expect((await ask({ type: 'verify' })).status).toBe(503);
    expect(firebase).toEqual([]);
  });
});
