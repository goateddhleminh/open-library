import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Github } from 'lucide-react';
import { GITHUB_REPO_URL, SITE_NAME, SITE_URL } from '@/lib/constants';

const title = 'About';
const description =
  'Learn why Open Library exists: a humble, open-source archive of AI prompts, backed-up GitHub skills, UI design examples, and project ideas.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/about` },
  openGraph: {
    title: `${title} · ${SITE_NAME}`,
    description,
    url: `${SITE_URL}/about`,
    type: 'website',
  },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="border-b border-[var(--border-strong)] pb-6">
        <h1 className="font-serif text-4xl tracking-tight text-[var(--fg)] sm:text-5xl">
          About Open Library
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--fg-muted)]">
          A small, open place for the AI prompts, agent skills, UI design examples, and project ideas collected while building software.
        </p>
      </header>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[var(--fg-muted)]">
        <p>
          Open Library started as a personal backup so useful prompts and open-source{' '}
          <code className="rounded border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs text-[var(--fg)]">
            SKILL.md
          </code>{' '}
          files wouldn&apos;t get lost across local folders or stale bookmarks. Because so much of this ecosystem is shared generously by other developers on GitHub, the whole archive is public and free to browse, search, and copy—with no logins or paywalls.
        </p>

        <p>
          Every third-party skill keeps its original author handle, GitHub repository link, and license right on the card and entry page. The Open Library web application itself is open source on GitHub.
        </p>

        <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-6">
          <Link
            href="/contribute"
            className="tactile inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-xs font-medium text-[var(--accent-fg)] hover:opacity-95"
          >
            <span>How to Contribute</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="tactile inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 text-xs font-medium text-[var(--fg)] hover:border-[var(--fg)]"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            <span>Source on GitHub</span>
          </a>
        </div>
      </div>
    </div>
  );
}
