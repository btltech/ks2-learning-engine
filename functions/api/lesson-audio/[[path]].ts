// Cloudflare Pages Function - serves the recorded lessons, questions and answers.
// The R2 bucket stays private; only recordings named by scripts/voice are exposed.
// Safari only plays sound that can be fetched in parts, so Range requests must work.

type PagesFunction<E = unknown> = (context: {
  request: Request;
  env: E;
  params: Record<string, string | string[]>;
}) => Response | Promise<Response>;

interface Env {
  APP_AUDIO?: R2Bucket;
}

const PREFIX = 'audio/lessons';
const RECORDING = /^\d+\/([0-9a-f]{2})\/\1[0-9a-f]{22}\.mp3$/;

// Never stored, so a recording made later is found as soon as it is uploaded.
const missing = (status: number, message: string) =>
  new Response(message, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });

const serve: PagesFunction<Env> = async ({ request, env, params }) => {
  if (!env.APP_AUDIO) return missing(503, 'Recordings are not set up');
  const name = [params.path].flat().join('/');
  if (!RECORDING.test(name)) return missing(404, 'Not found');
  const key = `${PREFIX}/${name}`;
  const head = request.method === 'HEAD';

  let object: R2Object | R2ObjectBody | null;
  try {
    object = head ? await env.APP_AUDIO.head(key) : await env.APP_AUDIO.get(key, { range: request.headers, onlyIf: request.headers });
  } catch {
    return missing(416, 'That part of the recording does not exist');
  }
  if (!object) return missing(404, 'Not recorded yet');

  const headers = new Headers({
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Content-Type': 'audio/mpeg',
    ETag: object.httpEtag,
  });
  const body = 'body' in object ? object.body : null;
  if (!head && !body) return new Response(null, { status: 304, headers });

  const range = !head && request.headers.has('Range')
    ? object.range as { offset?: number; length?: number; suffix?: number } | undefined
    : undefined;
  const start = range ? range.offset ?? object.size - (range.suffix ?? object.size) : 0;
  const length = range ? range.length ?? object.size - start : object.size;
  headers.set('Content-Length', String(length));
  if (range) headers.set('Content-Range', `bytes ${start}-${start + length - 1}/${object.size}`);
  return new Response(body, { status: range ? 206 : 200, headers });
};

export const onRequestGet = serve;
export const onRequestHead = serve;
