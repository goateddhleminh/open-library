import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Github, Plus, Scale } from 'lucide-react';
import { GITHUB_REPO_URL, SITE_NAME, SITE_URL, SUBMIT_ISSUE_URL } from '@/lib/constants';

const title = 'How to Contribute';
const description =
  'Submit AI prompts, open-source GitHub SKILL.md agent skills, UI design examples, or project ideas to Open Library.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/contribute` },
  openGraph: {
    title: `${title} · ${SITE_NAME}`,
    description,
    url: `${SITE_URL}/contribute`,
    type: 'website',
  },
};

export default function ContributePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="border-b border-[var(--border-strong)] pb-6">
        <h1 className="font-serif text-4xl tracking-tight text-[var(--fg)] sm:text-5xl">
          How to Contribute
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--fg-muted)]">
          Open Library is curated openly for developers and vibe coders. Anyone can suggest a useful prompt, agent skill, UI reference, or project idea via GitHub.
        </p>
      </header>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-[var(--fg)]">
        <section className="space-y-3">
          <h2 className="font-serif text-2xl text-[var(--fg)]">1. Open a pre-filled submission</h2>
          <p className="text-[var(--fg-muted)]">
            Click the button below to open our structured GitHub Issue form with fields for Title, Section, AI Tools, Content, Source/Credit, and License.
          </p>
          <div className="pt-1">
            <a
              href={SUBMIT_ISSUE_URL}
              target="_blank"
              rel="noreferrer"
              className="tactile inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-fg)] hover:opacity-95"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Submit an entry on GitHub</span>
            </a>
          </div>
        </section>

        <section className="space-y-3 border-t border-[var(--border)] pt-6">
          <h2 className="font-serif text-2xl text-[var(--fg)]">2. What makes a great entry</h2>
          <ul className="list-disc space-y-2 pl-5 text-[var(--fg-muted)]">
            <li>
              <strong className="text-[var(--fg)]">Prompts:</strong> Wrap customizable parts in{' '}
              <code className="rounded border border-[var(--border)] bg-[var(--bg-subtle)] px-1 py-0.5 font-mono text-xs text-[var(--fg)]">
                [brackets]
              </code>{' '}
              so they highlight automatically and are easy to reuse.
            </li>
            <li>
              <strong className="text-[var(--fg)]">Skills (SKILL.md):</strong> Always include the original author, GitHub repository URL, and SPDX license (e.g., MIT, Apache-2.0).
            </li>
            <li>
              <strong className="text-[var(--fg)]">Design Examples:</strong> Include a screenshot or preview URL, the prompt or CSS notes behind it, and an optional live demo link.
            </li>
            <li>
              <strong className="text-[var(--fg)]">AI Tools:</strong> Mention which tools you tested it with (Claude, Cursor, ChatGPT, Gemini, Antigravity, Copilot, etc.).
            </li>
          </ul>
        </section>

        <section className="space-y-3 border-t border-[var(--border)] pt-6">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="font-serif text-2xl text-[var(--fg)]">3. Attribution &amp; Licensing</h2>
          </div>
          <p className="text-[var(--fg-muted)]">
            We respect every creator&apos;s work. Third-party skills always link back to their original repository and display their license (or a clear warning when the upstream license is unknown). If you are an author and want attribution updated or an item removed, open an issue on{' '}
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-[var(--border-strong)] hover:text-[var(--accent)]"
            >
              GitHub
            </a>{' '}
            and it will be handled right away.
          </p>
        </section>

        <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-6">
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="tactile inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 text-xs font-medium text-[var(--fg)] hover:border-[var(--fg)]"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            <span>View Repository</span>
          </a>
          <Link
            href="/prompts"
            className="tactile inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--accent)]"
          >
            <span>Browse Prompts</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
