import Link from 'next/link';
import { Github } from 'lucide-react';
import { TABS } from '@/lib/constants';
import { BrandMark } from '@/components/BrandMark';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <BrandMark className="h-6 w-6 shrink-0" />
            <p className="text-base font-semibold tracking-[-0.02em] text-[var(--fg)]">Open Library</p>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[var(--fg-muted)]">
            An open personal shelf of AI prompts, backed-up GitHub skills, UI design recipes, and project ideas. Every third-party skill stays credited to its original author.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[var(--fg-muted)]">
          {TABS.map((t) => (
            <Link key={t.key} href={t.href} className="transition-colors hover:text-[var(--fg)]">
              {t.shortLabel}
            </Link>
          ))}
          <a
            href="https://github.com/goateddhleminh/open-library"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-[var(--fg)] transition-colors hover:border-[var(--fg)]"
          >
            <Github className="h-3.5 w-3.5" aria-hidden="true" />
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
