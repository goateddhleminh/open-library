import { cookies } from 'next/headers';
import { ADMIN_COOKIE_NAME, verifyPinSessionToken } from '@/lib/pin-auth';

export function isOwnerEmail(email: string | null | undefined, ownerEnv?: string): boolean {
  const configured = (ownerEnv ?? process.env.OWNER_EMAIL ?? '').trim().toLowerCase();
  const candidate = (email ?? '').trim().toLowerCase();
  if (!configured || !candidate) {
    return false;
  }
  return candidate === configured;
}

export type OwnerAuthResult =
  | { ok: true; email: string }
  | { ok: false; status: 401 | 403 | 503; error: string };

export async function requireOwnerSession(): Promise<OwnerAuthResult> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const valid = await verifyPinSessionToken(token);

  if (!valid) {
    return { ok: false, status: 401, error: 'Owner PIN session required.' };
  }

  return {
    ok: true,
    email: process.env.OWNER_EMAIL?.trim() || 'Owner',
  };
}
