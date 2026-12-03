import { createServerSupabase } from '@/lib/supabase/server';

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
  const supabase = await createServerSupabase();
  if (!supabase) {
    return { ok: false, status: 503, error: 'Supabase is not configured.' };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { ok: false, status: 401, error: 'Authentication required.' };
  }

  if (!isOwnerEmail(user.email, process.env.OWNER_EMAIL)) {
    return { ok: false, status: 403, error: 'Forbidden: owner account required.' };
  }

  return { ok: true, email: user.email! };
}
