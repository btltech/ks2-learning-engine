// Cloudflare Pages Function: sends the "confirm your email" and "choose a new
// password" emails through Resend, in DemiWura's own design.
//
// Firebase still creates the one-use links and checks them. When this service is
// not set up or not working it answers 502 or 503, and the website asks
// Firebase to send its own plain email instead.

import {
  commit, documentName, firestoreFields, getCors, getDocument, getGoogleAccessToken, getProjectId, getServiceAccount,
  jsonResponse, verifyFirebaseIdToken,
  type FirebaseFunctionEnv,
} from '../../functions-shared/firebase-admin';
import { countUse, type UsageLimits } from '../../functions-shared/ai-usage';
import { accountEmail, sendEmail, type AccountEmailType, type EmailEnv } from '../../functions-shared/email';

type Env = FirebaseFunctionEnv & EmailEnv;
type Context = { request: Request; env: Env; waitUntil: (promise: Promise<unknown>) => void };

/** Stops anyone filling a person's inbox. */
const PER_ADDRESS: UsageLimits = { perMinute: 1, perDay: 6 };
/** Password resets need no sign-in, so they are also limited by connection. A school shares one. */
const PER_CONNECTION: UsageLimits = { perMinute: 5, perDay: 40 };

const STATUS_PATH = 'emailLimits/resend-status';
const RETRY_AFTER_MS = 5 * 60_000;

/** Plain reasons only: Resend's own message can contain the account owner's address. */
function failureReason(error: unknown): string {
  const text = String(error);
  if (/not verified|verify (a|your) domain/i.test(text)) return 'domain-not-verified';
  return /api key/i.test(text) ? 'key-not-accepted' : 'other';
}

async function saveStatus(projectId: string, accessToken: string, reason: string) {
  await commit(projectId, accessToken, [{
    update: { name: documentName(projectId, STATUS_PATH), fields: firestoreFields({ ok: !reason, reason, checkedAt: Date.now() }) },
  }]);
}

/**
 * Is Resend able to send for us? This must be known before asking Firebase for a
 * link: once it has made one, Firebase refuses to send its own email for a while,
 * which would leave the person with no email at all. While Resend is not working,
 * its test inbox is tried every few minutes, so it is picked up once it is set up.
 * Returns the reason it cannot be used, or an empty string.
 */
async function resendProblem(env: Env, projectId: string, accessToken: string): Promise<string> {
  const status = await getDocument(projectId, accessToken, STATUS_PATH);
  if (status?.ok) return '';
  if (status && Date.now() - Number(status.checkedAt) < RETRY_AFTER_MS) return String(status.reason || 'other');
  const reason = await sendEmail(env, {
    to: 'delivered@resend.dev', subject: 'DemiWura email check', html: '<p>Automatic check.</p>', text: 'Automatic check.',
  }).then(() => '', failureReason);
  await saveStatus(projectId, accessToken, reason);
  return reason;
}

/** Counts are stored under a scrambled key, so the database never lists addresses. */
async function limitPath(secret: string, value: string): Promise<string> {
  const encode = (text: string) => new TextEncoder().encode(text);
  const key = await crypto.subtle.importKey('raw', encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const digest = await crypto.subtle.sign('HMAC', key, encode(value));
  return `emailLimits/${Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
}

/** Ask Firebase for a one-use code. Without `returnOobLink` Firebase sends its own email. */
async function firebaseCode(projectId: string, accessToken: string, type: AccountEmailType, email: string, returnOobLink: boolean) {
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/accounts:sendOobCode`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestType: type === 'verify' ? 'VERIFY_EMAIL' : 'PASSWORD_RESET', email, returnOobLink }),
    },
  );
  const data: any = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message || 'Unable to create the email link');
  if (!returnOobLink) return '';
  const code = new URL(data.oobLink).searchParams.get('oobCode');
  if (!code) throw new Error('The email link has no code');
  return code;
}

export const onRequestOptions = async ({ request, env }: Context) => {
  const cors = getCors(request, env);
  return new Response(null, { status: cors.allowed ? 204 : 403, headers: cors.headers });
};

export const onRequestPost = async ({ request, env, waitUntil }: Context): Promise<Response> => {
  const { allowed, headers } = getCors(request, env);
  const reply = (status: number, body: Record<string, unknown>, extra: Record<string, string> = {}) =>
    jsonResponse(status, body, { ...headers, ...extra });
  if (!allowed) return reply(403, { error: 'Origin not allowed' });

  const body: any = await request.json().catch(() => null);
  const type: AccountEmailType | null = body?.type === 'verify' || body?.type === 'reset' ? body.type : null;
  if (!type) return reply(400, { error: 'Unknown email type' });

  const projectId = getProjectId(env);
  const serviceAccount = getServiceAccount(env);
  if (!env.RESEND_API_KEY?.trim() || !projectId || !serviceAccount?.client_email || !serviceAccount.private_key) {
    return reply(503, { error: 'Email service is not set up' });
  }

  let email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (type === 'verify') {
    // Only ever to the signed-in person's own address, whatever the request says.
    try {
      const { claims } = await verifyFirebaseIdToken(projectId, request.headers.get('Authorization') || '');
      email = typeof claims.email === 'string' ? claims.email.toLowerCase() : '';
    } catch {
      return reply(401, { error: 'Please sign in again' });
    }
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply(400, { error: 'Invalid email address' });

  let accessToken: string;
  try {
    accessToken = await getGoogleAccessToken(serviceAccount);
    const problem = await resendProblem(env, projectId, accessToken);
    if (problem) return reply(503, { error: 'Email service is not ready', reason: problem });
    const checks: Array<[string, UsageLimits]> = [[`${type}:${email}`, PER_ADDRESS]];
    if (type === 'reset') {
      checks.unshift([`ip:${request.headers.get('CF-Connecting-IP') || 'unknown'}`, PER_CONNECTION]);
    }
    for (const [value, limits] of checks) {
      const path = await limitPath(serviceAccount.private_key, value);
      const decision = await countUse(projectId, accessToken, path, limits);
      if (!decision.allowed) {
        return reply(429, { error: 'Too many emails requested' }, { 'Retry-After': String(decision.retryAfterSeconds) });
      }
    }
  } catch (error) {
    console.error('[account-email] Could not prepare the email', error);
    return reply(503, { error: 'Email service is temporarily unavailable' });
  }

  const send = async () => {
    const code = await firebaseCode(projectId, accessToken, type, email, true);
    try {
      await sendEmail(env, { to: email, ...accountEmail(type, code) });
    } catch (error) {
      // The next person goes straight to Firebase instead of losing their email.
      await saveStatus(projectId, accessToken, failureReason(error)).catch(() => {});
      throw error;
    }
  };

  if (type === 'verify') {
    try {
      await send();
      return reply(200, { sent: true });
    } catch (error) {
      console.error('[account-email] Confirmation email failed', error);
      return reply(502, { error: 'Email could not be sent' });
    }
  }

  // Answer before looking the address up, so neither the words nor the time taken
  // reveal who has an account. Firebase's own email is the backup.
  waitUntil(send().catch(async (error) => {
    if (/EMAIL_NOT_FOUND|USER_NOT_FOUND/.test(String(error))) return;
    console.error('[account-email] Reset email failed, using Firebase', error);
    await firebaseCode(projectId, accessToken, type, email, false).catch((backupError) => {
      console.error('[account-email] Backup reset email failed', backupError);
    });
  }));
  return reply(200, { sent: true });
};
