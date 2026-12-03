import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { DEFAULT_SEED_CATEGORIES, TABS } from '@/lib/constants';
import type { LibraryStats } from '@/lib/types';

export function PillarGrid({ stats }: { stats: LibraryStats }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-2 border-b border-[var(--border-strong)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--fg)] sm:text-3xl">
          Four sections, shelved by how you build.
        </h2>
        <p className="max-w-sm text-sm text-[var(--fg-muted)]">
          Each tab keeps its own sub-categories, tags, and instant copy or download.
        </p>
      </div>

      {/* Ruled archival index ledger — replaces generic 4-card icon grid */}
      <div className="divide-y divide-[var(--border)] border-b border-[var(--border)]">
        {TABS.map((tab) => {
          const count = stats.countsByTab[tab.key] ?? 0;
          const previewThemes = DEFAULT_SEED_CATEGORIES[tab.key].slice(0, 4);

          return (
            <Link
              key={tab.key}
              href={tab.href}
              className="group grid grid-cols-1 items-baseline gap-4 px-2 py-6 transition-colors hover:bg-[var(--bg-elevated)] sm:grid-cols-12 sm:px-4"
            >
              <div className="sm:col-span-4">
                <h3 className="text-xl font-semibold tracking-[-0.025em] text-[var(--fg)] transition-colors group-hover:text-[var(--accent)] sm:text-2xl">
                  {tab.label}
                </h3>
              </div>

              <div className="space-y-2.5 sm:col-span-6">
                <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
                  {tab.description}
                </p>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--fg-muted)]">
                  {previewThemes.map((theme) => (
                    <span key={theme.slug} className="underline decoration-[var(--border-strong)]">
                      {theme.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:col-span-2 sm:justify-end">
                <span className="font-mono text-xs text-[var(--fg-muted)] tabular-nums">
                  {count} {count === 1 ? 'item' : 'items'}
                </span>
                <ArrowUpRight
                  className="h-4 w-4 text-[var(--fg-muted)] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                  aria-hidden="true"
                />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
