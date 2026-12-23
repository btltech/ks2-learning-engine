import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('jose', () => ({
  createRemoteJWKSet: () => ({}),
  importPKCS8: async () => ({}),
  jwtVerify: async () => ({ payload: { sub: 'admin-1', admin: true } }),
  SignJWT: class { constructor() { return new Proxy(this, { get: (_t, key, self) => (key === 'sign' ? async () => 'jwt' : () => self) }); } },
}));
import { onRequestPost } from './set-user-roles';

let targetUid = 'user-2';
let auditFails = false;
const calls: string[] = [];
let audit: any;

const run = (roles: string[]) => onRequestPost({
  request: new Request('https://demiwuraks2.co.uk/api/admin/set-user-roles', {
    method: 'POST', headers: { Authorization: 'Bearer token' }, body: JSON.stringify({ email: 'person@example.invalid', roles }),
  }),
  env: { FIREBASE_PROJECT_ID: 'p', FIREBASE_SERVICE_ACCOUNT_JSON: JSON.stringify({ client_email: 'a@b.c', private_key: 'key' }) },
  params: {}, waitUntil: () => {}, passThroughOnException: () => {}, next: async () => new Response(),
} as any);

beforeEach(() => {
  targetUid = 'user-2'; auditFails = false; calls.length = 0; audit = undefined;
  vi.stubGlobal('fetch', vi.fn(async (input: string, init: RequestInit = {}) => {
    const url = String(input);
    if (url.includes('oauth2')) return Response.json({ access_token: 'access' });
    if (url.endsWith('accounts:lookup')) return Response.json({ users: [{ localId: targetUid }] });
    if (url.endsWith(':commit')) {
      calls.push('audit'); audit = JSON.parse(String(init.body)).writes[0].update;
      return auditFails ? Response.json({ error: { message: 'down' } }, { status: 500 }) : Response.json({});
    }
    if (url.endsWith('accounts:update')) { calls.push('claims'); return Response.json({}); }
    if (init.method === 'PATCH') { calls.push('profile'); return Response.json({}); }
    return Response.json({ name: 'x/users/user-2', fields: { role: { stringValue: 'parent' }, roles: { arrayValue: { values: [{ stringValue: 'parent' }] } } } });
  }));
});

describe('changing roles', () => {
  it('records who changed what before making the change', async () => {
    expect((await run(['teacher'])).status).toBe(200);
    expect(calls).toEqual(['audit', 'claims', 'profile']);
    expect(audit.name).toContain('/adminAudit/');
    expect(audit.fields.actorUid.stringValue).toBe('admin-1');
    expect(audit.fields.targetUid.stringValue).toBe('user-2');
    expect(audit.fields.previousRoles.arrayValue.values).toEqual([{ stringValue: 'parent' }]);
    expect(audit.fields.newRoles.arrayValue.values).toEqual([{ stringValue: 'teacher' }]);
    expect(JSON.stringify(audit)).not.toContain('example.invalid');
  });

  it('changes nothing if the record cannot be saved', async () => {
    auditFails = true;
    expect((await run(['teacher'])).status).toBe(403);
    expect(calls).toEqual(['audit']);
  });

  it('stops an admin removing their own access, so one always remains', async () => {
    targetUid = 'admin-1';
    expect((await run(['parent'])).status).toBe(400);
    expect(calls).toEqual([]);
    expect((await run(['admin', 'parent'])).status).toBe(200);
  });
});
