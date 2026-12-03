export const ADMIN_COOKIE_NAME = 'ol_admin_session';

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function hmacSign(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return toHex(new Uint8Array(sig));
}

export function verifyAdminPin(candidate: string | null | undefined, configuredPin?: string): boolean {
  const expected = (configuredPin ?? process.env.ADMIN_PIN ?? '').trim();
  const actual = (candidate ?? '').trim();
  if (!expected || !actual) return false;
  return timingSafeEqualStr(actual, expected);
}

export async function createPinSessionToken(secret?: string): Promise<string> {
  const signingSecret = (secret ?? process.env.ADMIN_SESSION_SECRET ?? '').trim();
  if (!signingSecret) {
    throw new Error('ADMIN_SESSION_SECRET is not configured.');
  }
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `owner.${exp}`;
  const sig = await hmacSign(payload, signingSecret);
  return `${payload}.${sig}`;
}

export async function verifyPinSessionToken(
  token: string | null | undefined,
  secret?: string
): Promise<boolean> {
  const signingSecret = (secret ?? process.env.ADMIN_SESSION_SECRET ?? '').trim();
  if (!token || !signingSecret) return false;

  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'owner') return false;

  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const expectedSig = await hmacSign(`${parts[0]}.${parts[1]}`, signingSecret);
  return timingSafeEqualStr(parts[2], expectedSig);
}
