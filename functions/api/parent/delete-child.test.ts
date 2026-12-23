import { beforeEach, describe, expect, it, vi } from 'vitest';

const data = vi.hoisted(() => ({ deleteChildData: vi.fn(), deleteAuthUser: vi.fn() }));
vi.mock('../../../functions-shared/child-data', () => data);
vi.mock('jose', () => ({
  createRemoteJWKSet: () => ({}),
  importPKCS8: async () => ({}),
  jwtVerify: async () => ({ payload: { sub: 'parent-1' } }),
  SignJWT: class { constructor() { return new Proxy(this, { get: (_t, key, self) => (key === 'sign' ? async () => 'jwt' : () => self) }); } },
}));
import { onRequestPost } from './delete-child';

const commits: any[] = [];
let childParent = 'parent-1';
const run = () => onRequestPost({
  request: new Request('https://demiwuraks2.co.uk/api/parent/delete-child', {
    method: 'POST', headers: { Origin: 'https://demiwuraks2.co.uk', Authorization: 'Bearer token' }, body: JSON.stringify({ childId: 'kid' }),
  }),
  env: { FIREBASE_PROJECT_ID: 'p', FIREBASE_SERVICE_ACCOUNT_JSON: JSON.stringify({ client_email: 'a@b.c', private_key: 'key' }) },
  params: {}, waitUntil: () => {}, passThroughOnException: () => {}, next: async () => new Response(),
} as any);

beforeEach(() => {
  vi.clearAllMocks();
  commits.length = 0;
  childParent = 'parent-1';
  data.deleteChildData.mockResolvedValue(undefined);
  data.deleteAuthUser.mockResolvedValue(undefined);
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit = {}) => {
    if (String(url).endsWith(':commit')) { commits.push(JSON.parse(String(init.body))); return Response.json({}); }
    if (String(url).endsWith('/users/parent-1')) return Response.json({ fields: { role: { stringValue: 'parent' } } });
    if (String(url).endsWith('/users/kid')) return Response.json({ fields: { parentId: { stringValue: childParent } } });
    return Response.json({ access_token: 'token', expires_in: 3600 });
  }));
});

describe('deleting a child', () => {
  it('deletes the saved records and sign-in, then the profile', async () => {
    expect((await run()).status).toBe(200);
    expect(data.deleteChildData).toHaveBeenCalledWith('p', 'token', 'kid');
    expect(data.deleteAuthUser).toHaveBeenCalledWith('p', 'token', 'kid');
    expect(JSON.stringify(commits)).toContain('{"delete":"projects/p/databases/(default)/documents/users/kid"}');
  });

  it.each(['deleteChildData', 'deleteAuthUser'] as const)('keeps the profile so the parent can retry when %s fails', async (step) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    data[step].mockRejectedValue(new Error('internal detail'));
    const response = await run();
    expect(response.status).toBe(500);
    expect((await response.json() as any).error).toMatch(/press Delete again/);
    expect(commits).toHaveLength(0);
  });

  it("refuses another parent's child and deletes nothing", async () => {
    childParent = 'someone-else';
    expect((await run()).status).toBe(403);
    expect(data.deleteChildData).not.toHaveBeenCalled();
    expect(commits).toHaveLength(0);
  });
});
