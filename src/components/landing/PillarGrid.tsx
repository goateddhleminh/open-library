import Link from 'next/link';
import { ArrowUpRight, Cpu, LayoutGrid, Lightbulb, Sparkles } from 'lucide-react';
import { DEFAULT_SEED_CATEGORIES, TABS, type TabMeta } from '@/lib/constants';
import type { LibraryStats } from '@/lib/types';

const ICONS: Record<TabMeta['icon'], React.ComponentType<{ className?: string }>> = {
  Sparkles,
  Cpu,
  LayoutGrid,
  Lightbulb,
};

const BENTO_SPANS = [
  'md:col-span-7',
  'md:col-span-5',
  'md:col-span-5',
  'md:col-span-7',
];

export function PillarGrid({ stats }: { stats: LibraryStats }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
            Four Focused Pillars
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--fg)] sm:text-3xl">
            Every resource organized by how you actually build.
          </h2>
        </div>
        <p className="max-w-sm text-sm text-[var(--fg-muted)]">
          Each tab carries its own themed sub-categories, tag filters, and one-click copy or export.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        {TABS.map((tab, idx) => {
          const Icon = ICONS[tab.icon];
          const count = stats.countsByTab[tab.key] ?? 0;
          const previewThemes = DEFAULT_SEED_CATEGORIES[tab.key].slice(0, 4);

          return (
            <Link
              key={tab.key}
              href={tab.href}
              className={`tactile group relative flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 hover:border-[var(--border-strong)] ${BENTO_SPANS[idx]}`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-xs text-[var(--fg-muted)]">
                      {count} {count === 1 ? 'item' : 'items'}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[var(--fg-muted)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--fg)]"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <h3 className="mt-5 text-xl font-semibold tracking-tight text-[var(--fg)]">
                  {tab.label}
                </h3>
                <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[var(--fg-muted)]">
                  {tab.description}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-1.5">
                {previewThemes.map((theme) => (
                  <span
                    key={theme.slug}
                    className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs text-[var(--fg-muted)]"
                  >
                    {theme.name}
                  </span>
                ))}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
