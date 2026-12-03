'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Copy, Search } from 'lucide-react';
import { APPLE_SPRING } from '@/lib/motion';
import type { LibraryStats, TabKey } from '@/lib/types';

interface SpecimenTab {
  key: TabKey;
  tabLabel: string;
  catalogCode: string;
  title: string;
  category: string;
  credit: string;
  excerpt: string;
  href: string;
}

const SPECIMENS: SpecimenTab[] = [
  {
    key: 'prompts',
    tabLabel: 'Prompts',
    catalogCode: 'PRM-01',
    title: 'Editorial SaaS Hero Architecture',
    category: 'Web Design',
    credit: 'Claude · Cursor',
    excerpt:
      'Design a high-contrast [industry] landing page using crisp hairline rules, serif display typography, and one restrained accent color...',
    href: '/prompts',
  },
  {
    key: 'skills',
    tabLabel: 'Skills',
    catalogCode: 'SKL-04',
    title: 'apple-design / Fluid Motion',
    category: 'UI & Design · SKILL.md',
    credit: 'Backed up from GitHub',
    excerpt:
      '---\nname: apple-design\n---\nStart motion from current on-screen velocity. Use critically damped springs (bounce: 0) by default...',
    href: '/skills',
  },
  {
    key: 'designs',
    tabLabel: 'Designs',
    catalogCode: 'DSN-09',
    title: 'Archival Command Palette Sheet',
    category: 'Micro-interactions',
    credit: 'WebP Preview + Recipe',
    excerpt:
      'Warm bone canvas (#F7F5F0), 1px warm stone hairlines, tactile pointer-down scale(0.97), instant Escape dismissal.',
    href: '/designs',
  },
  {
    key: 'ideas',
    tabLabel: 'Ideas',
    catalogCode: 'IDA-02',
    title: 'Local-First Prompt Diff Bench',
    category: 'Dev Tools · Building',
    credit: 'Open Build Notes',
    excerpt:
      'Compare two prompt revisions side by side against a fixed rubric and export the winning template straight into Open Library.',
    href: '/ideas',
  },
];

export function HeroKinetic({ stats }: { stats: LibraryStats }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [copiedDemo, setCopiedDemo] = useState(false);
  const prefersReduced = useReducedMotion();
  const active = SPECIMENS[activeIdx];

  const handleDemoCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
    setCopiedDemo(true);
    setTimeout(() => setCopiedDemo(false), 1400);
  };

  return (
    <section className="border-b border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Editorial Left Column — zero eyebrow, zero hero-metric clichés */}
        <div className="space-y-6 lg:col-span-6 lg:pt-4">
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

        {/* Right Column — Physical Tabbed Archival Specimen Folio */}
        <div className="lg:col-span-6">
          {/* Physical folder tabs seated on top edge of specimen card */}
          <div className="flex items-end gap-1 pl-2" role="tablist" aria-label="Sample library specimens">
            {SPECIMENS.map((spec, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={spec.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveIdx(idx)}
                  className={`tactile relative cursor-pointer rounded-t-lg border-x border-t px-3.5 py-2 text-xs font-medium ${
                    selected
                      ? '-mb-px z-10 border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="specimen-tab-accent"
                      transition={APPLE_SPRING}
                      className="absolute inset-x-0 -top-px h-[2px] rounded-t-full bg-[var(--accent)]"
                    />
                  )}
                  {spec.tabLabel}
                </button>
              );
            })}
          </div>

          {/* Ruled Specimen Card */}
          <motion.div
            key={active.key}
            initial={prefersReduced ? false : { opacity: 0.65, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={APPLE_SPRING}
            style={{ boxShadow: 'var(--shadow-card)' }}
            className="rounded-b-xl rounded-tr-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)]"
          >
            {/* Ruled header fields */}
            <div className="grid grid-cols-12 border-b border-[var(--border)] text-xs">
              <div className="col-span-8 border-r border-[var(--border)] px-4 py-3">
                <span className="block text-[11px] text-[var(--fg-muted)]">Entry</span>
                <span className="mt-0.5 block font-medium text-[var(--fg)]">{active.title}</span>
              </div>
              <div className="col-span-4 px-4 py-3">
                <span className="block text-[11px] text-[var(--fg-muted)]">Index</span>
                <span className="mt-0.5 block font-mono text-[var(--fg)]">{active.catalogCode}</span>
              </div>
            </div>

            <div className="grid grid-cols-12 border-b border-[var(--border)] text-xs">
              <div className="col-span-7 border-r border-[var(--border)] px-4 py-2.5 text-[var(--fg-muted)]">
                {active.category}
              </div>
              <div className="col-span-5 px-4 py-2.5 text-[var(--fg-muted)]">{active.credit}</div>
            </div>

            {/* Specimen content */}
            <div className="p-4">
              <pre className="min-h-[126px] whitespace-pre-wrap rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-4 font-mono text-xs leading-relaxed text-[var(--fg)]">
                {active.excerpt}
              </pre>
            </div>

            {/* Ruled footer bar */}
            <div className="flex items-center justify-between border-t border-[var(--border)] px-4 py-3">
              <Link
                href={active.href}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--fg)] hover:text-[var(--accent)]"
              >
                <span>Open {active.tabLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={() => void handleDemoCopy(active.excerpt)}
                className={`tactile inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-medium ${
                  copiedDemo
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg)] text-[var(--fg)] hover:border-[var(--fg)]'
                }`}
              >
                {copiedDemo ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy excerpt</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
