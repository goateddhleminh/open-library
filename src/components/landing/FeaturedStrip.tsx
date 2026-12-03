import Link from 'next/link';
import { ArrowRight, ExternalLink } from 'lucide-react';
import type { LibraryItem } from '@/lib/types';

export function FeaturedStrip({ items }: { items: LibraryItem[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
            Recently Curated
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--fg)]">
            Fresh from the archive
          </h2>
        </div>
        <Link
          href="/prompts"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
        >
          <span>Browse all</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] p-10 text-center">
          <p className="text-sm font-medium text-[var(--fg)]">
            The archive is ready for its first curation.
          </p>
          <p className="mt-1 text-xs text-[var(--fg-muted)]">
            Sign in to the Owner Admin panel to post your first prompt, import a GitHub SKILL.md, or bulk-drop markdown files.
          </p>
          <Link
            href="/admin"
            className="tactile mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)]"
          >
            <span>Open Owner Admin</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/item/${item.slug}`}
              className="tactile group flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 hover:border-[var(--border-strong)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-[var(--border)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] uppercase text-[var(--accent)]">
                    {item.tab}
                  </span>
                  {item.category_name && (
                    <span className="truncate text-xs text-[var(--fg-muted)]">
                      {item.category_name}
                    </span>
                  )}
                </div>
                <h3 className="mt-3 line-clamp-1 text-base font-semibold tracking-tight text-[var(--fg)] group-hover:text-[var(--accent)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--fg-muted)]">
                  {item.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs text-[var(--fg-muted)]">
                <span className="truncate font-mono">
                  {item.source_author ? `@${item.source_author}` : 'Curated'}
                </span>
                <span className="inline-flex items-center gap-1 text-[var(--fg)]">
                  <span>View</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
