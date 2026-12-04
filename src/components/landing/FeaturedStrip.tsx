import Link from 'next/link';
import { ArrowRight, Plus } from 'lucide-react';
import { getItemHref, SUBMIT_ISSUE_URL } from '@/lib/constants';
import type { LibraryItem } from '@/lib/types';

export function FeaturedStrip({ items }: { items: LibraryItem[] }) {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-end justify-between gap-4 border-b border-[var(--border)] pb-3">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--fg)]">
          Recently shelved
        </h2>
        <Link
          href="/prompts"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-[var(--fg-muted)] transition-colors hover:text-[var(--accent)]"
        >
          <span>Browse all</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-[var(--fg)]">
              This shelf is just getting started.
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
              Have a great AI prompt, agent skill, or UI reference worth sharing? Submit it and help build the open archive.
            </p>
          </div>
          <a
            href={SUBMIT_ISSUE_URL}
            target="_blank"
            rel="noreferrer"
            className="tactile inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-medium text-[var(--accent-fg)] hover:opacity-95"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Submit a prompt</span>
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item.id}
              href={getItemHref(item.tab, item.slug)}
              style={{ boxShadow: 'var(--shadow-card)' }}
              className="tactile group flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 hover:border-[var(--border-strong)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--fg-muted)]">
                  <span className="font-medium capitalize text-[var(--accent)]">{item.tab}</span>
                  {item.category_name && <span className="truncate">{item.category_name}</span>}
                </div>
                <h3 className="mt-2.5 line-clamp-1 text-base font-semibold tracking-[-0.02em] text-[var(--fg)] group-hover:text-[var(--accent)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--fg-muted)]">
                  {item.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs text-[var(--fg-muted)]">
                <span className="truncate font-mono">
                  {item.source_author ? `@${item.source_author}` : 'Open Library'}
                </span>
                <span className="font-medium text-[var(--fg)] group-hover:text-[var(--accent)]">
                  Read →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
