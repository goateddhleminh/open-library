import Link from 'next/link';
import { Github, Plus } from 'lucide-react';
import { GITHUB_REPO_URL, SUBMIT_ISSUE_URL, TABS } from '@/lib/constants';
import { BrandMark } from '@/components/BrandMark';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <BrandMark className="h-6 w-6 shrink-0" />
              <p className="font-serif text-xl text-[var(--fg)]">Open Library</p>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-[var(--fg-muted)]">
              Open-source archive of AI prompts, agent skills, UI designs, and project ideas. Site code is MIT-licensed; every third-party skill keeps its original author credit, repository link, and license.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[var(--fg-muted)]">
            {TABS.map((t) => (
              <Link
                key={t.key}
                href={t.href}
                className="inline-flex min-h-[44px] items-center transition-colors hover:text-[var(--fg)]"
              >
                {t.shortLabel}
              </Link>
            ))}
            <Link
              href="/contribute"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-[var(--fg)]"
            >
              Contribute
            </Link>
            <Link
              href="/about"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-[var(--fg)]"
            >
              About
            </Link>
            <a
              href={SUBMIT_ISSUE_URL}
              target="_blank"
              rel="noreferrer"
              className="tactile inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 text-[var(--accent-fg)] hover:opacity-95"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Submit</span>
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="tactile inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 text-[var(--fg)] transition-colors hover:border-[var(--fg)]"
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              <span>GitHub</span>
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5 text-[11px] text-[var(--fg-muted)]">
          <span>Curated openly for builders. No tracking, no paywalls.</span>
          <Link
            href="/admin"
            className="transition-colors hover:text-[var(--fg)]"
          >
            Maintainer
          </Link>
        </div>
      </div>
    </footer>
  );
}
