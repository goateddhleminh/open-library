'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Github, Lock, Mail, ShieldAlert } from 'lucide-react';
import { createBrowserSupabase, isSupabaseConfigured } from '@/lib/supabase/client';

function AdminLoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get('error');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState<'email' | 'github' | null>(null);
  const [error, setError] = useState<string | null>(
    errorParam === 'not_owner'
      ? 'This account is not configured as the Open Library owner.'
      : errorParam === 'auth_failed'
        ? 'Sign-in failed. Check your Supabase Auth settings.'
        : null
  );

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured()) {
      setError('Supabase environment variables are not configured yet.');
      return;
    }
    setLoading('email');
    setError(null);
    try {
      const supabase = createBrowserSupabase();
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authErr) {
        setError(authErr.message);
        setLoading(null);
        return;
      }
      router.push('/admin');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
      setLoading(null);
    }
  };

  const handleGitHubSignIn = async () => {
    if (!isSupabaseConfigured()) {
      setError('Supabase environment variables are not configured yet.');
      return;
    }
    setLoading('github');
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
        setLoading(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start GitHub sign-in.');
      setLoading(null);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-16">
      <div
        style={{ boxShadow: 'var(--shadow-card)' }}
        className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-8"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--accent)]">
          <Lock className="h-4 w-4" aria-hidden="true" />
        </div>

        <h1 className="mt-5 font-serif text-3xl tracking-tight text-[var(--fg)]">
          Owner Admin
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
          Sign in with your owner account to publish prompts, import GitHub{' '}
          <code className="rounded border border-[var(--border)] bg-[var(--bg-subtle)] px-1 py-0.5 font-mono text-xs text-[var(--fg)]">
            SKILL.md
          </code>{' '}
          files, bulk-upload markdown, and manage categories.
        </p>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-600/25 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-400">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleEmailSignIn} className="mt-6 space-y-3.5">
          <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
            <span>Owner Email</span>
            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="min-h-[42px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
            <span>Password</span>
            <input
              required
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="min-h-[42px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
            />
          </label>

          <button
            type="submit"
            disabled={loading !== null}
            className="tactile flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-[var(--accent-fg)] hover:opacity-95 disabled:opacity-50"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>{loading === 'email' ? 'Signing in...' : 'Sign in with Email'}</span>
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-[var(--fg-muted)]">
          <span className="h-px flex-1 bg-[var(--border)]" />
          <span>or</span>
          <span className="h-px flex-1 bg-[var(--border)]" />
        </div>

        <button
          type="button"
          onClick={handleGitHubSignIn}
          disabled={loading !== null}
          className="tactile flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2 text-sm font-medium text-[var(--fg)] hover:border-[var(--fg)] disabled:opacity-50"
        >
          <Github className="h-4 w-4" aria-hidden="true" />
          <span>{loading === 'github' ? 'Redirecting to GitHub...' : 'Continue with GitHub'}</span>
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
