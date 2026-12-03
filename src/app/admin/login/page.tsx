'use client';

import { useState } from 'react';
import { ArrowRight, KeyRound, ShieldAlert } from 'lucide-react';

export default function AdminLoginPage() {
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim() || loading) return;

    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pin.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Incorrect PIN.');
        setLoading(false);
        return;
      }
      window.location.assign('/admin');
    } catch {
      setError('Network error while verifying PIN.');
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-16">
      <div
        style={{ boxShadow: 'var(--shadow-card)' }}
        className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-8"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--accent)]">
          <KeyRound className="h-4 w-4" aria-hidden="true" />
        </div>

        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-[var(--fg)]">
          Owner Admin
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
          Enter your owner PIN to publish prompts, import GitHub{' '}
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

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
            <span>Admin PIN</span>
            <input
              required
              autoFocus
              type="password"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={12}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••••"
              className="min-h-[46px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-4 font-mono text-lg tracking-[0.35em] text-[var(--fg)] placeholder:tracking-[0.25em] focus:border-[var(--accent)] focus:outline-none"
            />
          </label>

          <button
            type="submit"
            disabled={loading || !pin.trim()}
            className="tactile flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-[var(--accent-fg)] hover:opacity-95 disabled:opacity-50"
          >
            <span>{loading ? 'Unlocking...' : 'Unlock Admin'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
