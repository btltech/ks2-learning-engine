import { describe, expect, it, vi } from 'vitest';
import { onRequestGet, onRequestHead } from './[[path]]';

const name = `1/ab/ab${'0'.repeat(22)}.mp3`;
const run = (handler: typeof onRequestGet, path: string, bucket: unknown, headers: Record<string, string> = {}, method = 'GET') =>
  handler({ request: new Request(`https://demiwuraks2.co.uk/api/lesson-audio/${path}`, { headers, method }), env: { APP_AUDIO: bucket as R2Bucket }, params: { path: path.split('/') } });
const stored = (extra = {}) => ({ get: vi.fn(async () => ({ size: 1000, httpEtag: '"e"', body: 'sound', ...extra })), head: vi.fn(async () => ({ size: 1000, httpEtag: '"e"' })) });

describe('lesson recordings', () => {
  it('serves a whole recording and lets browsers keep it', async () => {
    const bucket = stored();
    const response = await run(onRequestGet, name, bucket);
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('audio/mpeg');
    expect(response.headers.get('Cache-Control')).toContain('immutable');
    expect(bucket.get).toHaveBeenCalledWith(`audio/lessons/${name}`, expect.anything());
  });

  it('serves part of a recording, which Safari needs', async () => {
    const response = await run(onRequestGet, name, stored({ range: { offset: 0, length: 2 } }), { Range: 'bytes=0-1' });
    expect(response.status).toBe(206);
    expect(response.headers.get('Content-Range')).toBe('bytes 0-1/1000');
    expect(response.headers.get('Content-Length')).toBe('2');
  });

  it('refuses any other file in the storage', async () => {
    const bucket = stored();
    for (const path of ['../models/x', 'models/kokoro-82m-v1.0/config.json', `1/cd/ab${'0'.repeat(22)}.mp3`, `${name}.txt`]) {
      expect((await run(onRequestGet, path, bucket)).status).toBe(404);
    }
    expect(bucket.get).not.toHaveBeenCalled();
  });

  it('does not let browsers remember that a recording is missing', async () => {
    const response = await run(onRequestGet, name, { get: async () => null });
    expect(response.status).toBe(404);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect((await run(onRequestGet, name, undefined)).status).toBe(503);
  });

  it('answers a header check without sending the sound', async () => {
    const response = await run(onRequestHead, name, stored(), {}, 'HEAD');
    expect(response.status).toBe(200);
    expect(await response.text()).toBe('');
    expect(response.headers.get('Content-Length')).toBe('1000');
  });
});
