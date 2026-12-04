'use client';

import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { CopyButton } from '@/components/catalog/CopyButton';
import { getItemHref, TAB_MAP } from '@/lib/constants';
import type { LibraryItem, LibraryStats } from '@/lib/types';

export function HeroKinetic({
  stats,
  spotlightItem,
}: {
  stats: LibraryStats;
  spotlightItem?: LibraryItem | null;
}) {
  const hasSpotlight = Boolean(spotlightItem);
  const spotlightHref = spotlightItem ? getItemHref(spotlightItem.tab, spotlightItem.slug) : '/prompts';
  const spotlightExcerpt = spotlightItem
    ? spotlightItem.content.slice(0, 260) + (spotlightItem.content.length > 260 ? '...' : '')
    : '';
  const spotlightTabLabel = spotlightItem ? TAB_MAP[spotlightItem.tab].shortLabel : 'Prompts';

  return (
    <section className="border-b border-[var(--border)] bg-[var(--bg)]">
      <div
        className={`mx-auto grid max-w-6xl grid-cols-1 items-start gap-12 px-4 py-14 sm:px-6 md:py-20 lg:gap-12 lg:px-8 ${
          hasSpotlight ? 'lg:grid-cols-12' : ''
        }`}
      >
        {/* Editorial Left Column */}
        <div className={`space-y-6 ${hasSpotlight ? 'lg:col-span-6 lg:pt-4' : 'max-w-2xl'}`}>
          <h1 className="text-4xl font-semibold leading-[1.06] tracking-[-0.035em] text-[var(--fg)] sm:text-5xl">
            An open shelf for prompts, skills, and craft.
          </h1>

          <p className="max-w-lg text-[15px] leading-relaxed text-[var(--fg-muted)] sm:text-base">
            A personal backup turned public archive. Browse categorized AI prompts, preserved GitHub{' '}
            <code className="rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[13px] text-[var(--fg)]">
              SKILL.md
            </code>{' '}
            files, visual design recipes, and project notes—one click to copy, always credited to their authors.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/prompts"
              className="tactile inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-fg)] hover:opacity-95"
            >
              <span>Browse Prompts</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-command-search'))}
              className="tactile inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-medium text-[var(--fg)] hover:border-[var(--fg)]"
            >
              <Search className="h-4 w-4 text-[var(--fg-muted)]" aria-hidden="true" />
              <span>Search Archive</span>
              <kbd className="rounded border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--fg-muted)]">
                Ctrl K
              </kbd>
            </button>
          </div>

          <p className="pt-2 text-xs text-[var(--fg-muted)] tabular-nums">
            Currently shelving {stats.totalItems} {stats.totalItems === 1 ? 'entry' : 'entries'} across{' '}
            {stats.totalCategories} themed categories.
          </p>
        </div>

        {/* Right Column — Real Database Spotlight Entry (hidden when DB has no entries) */}
        {spotlightItem && (
          <div className="lg:col-span-6">
            <div
              style={{ boxShadow: 'var(--shadow-card)' }}
              className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)]"
            >
              <div className="grid grid-cols-12 border-b border-[var(--border)] text-xs">
                <div className="col-span-8 border-r border-[var(--border)] px-4 py-3">
                  <span className="block text-[11px] text-[var(--fg-muted)]">
                    {spotlightItem.copy_count > 0 ? 'Most copied' : 'Latest entry'}
                  </span>
                  <Link
                    href={spotlightHref}
                    className="mt-0.5 block truncate font-medium text-[var(--fg)] hover:text-[var(--accent)]"
                  >
                    {spotlightItem.title}
                  </Link>
                </div>
                <div className="col-span-4 px-4 py-3">
                  <span className="block text-[11px] text-[var(--fg-muted)]">Section</span>
                  <span className="mt-0.5 block font-mono text-[var(--accent)]">
                    {spotlightTabLabel}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-12 border-b border-[var(--border)] text-xs">
                <div className="col-span-7 truncate border-r border-[var(--border)] px-4 py-2.5 text-[var(--fg-muted)]">
                  {spotlightItem.category_name ?? 'General'}
                </div>
                <div className="col-span-5 truncate px-4 py-2.5 text-[var(--fg-muted)]">
                  {spotlightItem.tools.length > 0
                    ? spotlightItem.tools.slice(0, 2).join(' · ')
                    : spotlightItem.source_author
                      ? `@${spotlightItem.source_author}`
                      : 'Open Library'}
                </div>
              </div>

              <div className="p-4">
                <pre className="min-h-[126px] whitespace-pre-wrap rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-4 font-mono text-xs leading-relaxed text-[var(--fg)]">
                  {spotlightExcerpt}
                </pre>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] px-4 py-3">
                <Link
                  href={spotlightHref}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-[var(--fg)] hover:text-[var(--accent)]"
                >
                  <span>Open full entry</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>

                <div className="flex flex-wrap items-center gap-2">
                  <CopyButton
                    itemId={spotlightItem.id}
                    content={spotlightExcerpt}
                    initialCount={spotlightItem.copy_count}
                    compact
                    label="Copy excerpt"
                    incrementCounter={false}
                  />
                  <CopyButton
                    itemId={spotlightItem.id}
                    content={spotlightItem.content}
                    initialCount={spotlightItem.copy_count}
                    compact
                    label="Copy full prompt"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
