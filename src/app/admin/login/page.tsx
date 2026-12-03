'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Github, Lock, ShieldAlert } from 'lucide-react';
import { createBrowserSupabase, isSupabaseConfigured } from '@/lib/supabase/client';

function AdminLoginInner() {
  const searchParams = useSearchParams();
  const errorParam = searchParams.get('error');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    errorParam === 'not_owner'
      ? 'This GitHub account is not configured as the Open Library owner.'
      : errorParam === 'auth_failed'
        ? 'GitHub sign-in failed. Check your Supabase OAuth callback URL.'
        : null
  );

  const handleGitHubSignIn = async () => {
    if (!isSupabaseConfigured()) {
      setError('Supabase environment variables are not configured yet.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const supabase = createBrowserSupabase();
      const { error: authErr } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/admin`,
        },
      });
      if (authErr) {
        setError(authErr.message);
        setLoading(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start GitHub sign-in.');
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-16">
      <div className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-8 shadow-2xl">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--accent-soft)] text-[var(--accent)]">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>

        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-[var(--fg)]">
          Owner Admin
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
          Sign in with your GitHub owner account to publish prompts, import GitHub{' '}
          <code className="font-mono text-xs text-[var(--fg)]">SKILL.md</code> files, bulk-upload
          markdown, and manage categories.
        </p>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-400">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleGitHubSignIn}
          disabled={loading}
          className="tactile mt-6 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[var(--fg)] px-4 py-2.5 text-sm font-medium text-[var(--bg)] hover:opacity-90 disabled:opacity-50"
        >
          <Github className="h-4 w-4" aria-hidden="true" />
          <span>{loading ? 'Redirecting to GitHub...' : 'Continue with GitHub'}</span>
        </button>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={null}>
      <AdminLoginInner />
    </Suspense>
  );
}
