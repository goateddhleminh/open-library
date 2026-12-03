import Link from 'next/link';
import { BookOpen, Github } from 'lucide-react';
import { TABS } from '@/lib/constants';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--fg)]">
            <BookOpen className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>Open Library</span>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[var(--fg-muted)]">
            A humble, open-source collection of AI prompts, backed-up GitHub skills, design references, and ideas. All third-party skills remain credited to their original authors.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--fg-muted)]">
          {TABS.map((t) => (
            <Link key={t.key} href={t.href} className="transition-colors hover:text-[var(--fg)]">
              {t.shortLabel}
            </Link>
          ))}
          <a
            href="https://github.com/goateddhleminh/open-library"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-[var(--fg)] transition-colors hover:border-[var(--border-strong)]"
          >
            <Github className="h-3.5 w-3.5" aria-hidden="true" />
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
