'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, Check, Copy, Cpu, LayoutGrid, Lightbulb, Search, Sparkles } from 'lucide-react';
import { APPLE_SPRING } from '@/lib/motion';
import type { LibraryStats, TabKey } from '@/lib/types';

interface DeckCard {
  key: TabKey;
  label: string;
  badge: string;
  title: string;
  snippet: string;
  meta: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DECK_CARDS: DeckCard[] = [
  {
    key: 'prompts',
    label: 'Prompt',
    badge: 'Web Design',
    title: 'Editorial SaaS Hero Architecture',
    snippet:
      'Design a high-contrast [industry] landing page using Swiss grid alignment, tight display tracking, and a single restrained accent...',
    meta: 'Claude · Cursor',
    href: '/prompts',
    icon: Sparkles,
  },
  {
    key: 'skills',
    label: 'Skill',
    badge: 'SKILL.md',
    title: 'apple-design / Fluid Motion',
    snippet:
      '---\nname: apple-design\n---\nStart motion from current on-screen velocity. Use critically damped springs (bounce: 0) by default...',
    meta: 'Backed up from GitHub',
    href: '/skills',
    icon: Cpu,
  },
  {
    key: 'designs',
    label: 'Design Example',
    badge: 'Micro-interaction',
    title: 'Translucent Spring Command Palette',
    snippet:
      'backdrop-blur-xl · border-white/10 · tactile pointer-down scale(0.97) · instant Escape dismissal with zero exit lag.',
    meta: 'WebP Preview + Recipe',
    href: '/designs',
    icon: LayoutGrid,
  },
  {
    key: 'ideas',
    label: 'Idea',
    badge: 'Building',
    title: 'Local-First Prompt Diff & Eval Bench',
    snippet:
      'Compare two prompt revisions side-by-side against a fixed rubric and export the winning template straight to Open Library.',
    meta: 'Status: Building',
    href: '/ideas',
    icon: Lightbulb,
  },
];

export function HeroKinetic({ stats }: { stats: LibraryStats }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [copiedDemo, setCopiedDemo] = useState(false);
  const prefersReduced = useReducedMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-6, 6]), {
    stiffness: 180,
    damping: 26,
  });
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [6, -6]), {
    stiffness: 180,
    damping: 26,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const handleDemoCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard may be unavailable in non-secure contexts
    }
    setCopiedDemo(true);
    setTimeout(() => setCopiedDemo(false), 1400);
  };

  return (
    <section className="relative overflow-hidden border-b border-[var(--border)]">
      {/* Subtle ambient light field */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-[420px] max-w-4xl rounded-full bg-emerald-500/[0.08] blur-[110px]"
      />

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Editorial Left Column */}
        <div className="space-y-8 lg:col-span-6">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={APPLE_SPRING}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-1.5 text-xs font-medium text-[var(--fg-muted)]"
          >
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <span>Open-Source AI Archive · Curated for Builders</span>
          </motion.div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...APPLE_SPRING, delay: 0.04 }}
            className="space-y-4"
          >
            <h1 className="text-4xl font-semibold leading-[1.06] tracking-tighter text-[var(--fg)] sm:text-5xl lg:text-6xl">
              Prompts, skills, and craft—kept open and ready to ship.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">
              A clean personal archive turned public library. Browse categorized AI prompts, backed-up GitHub{' '}
              <code className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[0.9em] text-[var(--fg)]">
                SKILL.md
              </code>{' '}
              files, visual design recipes, and project sparks—one click to copy, always credited.
            </p>
          </motion.div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...APPLE_SPRING, delay: 0.08 }}
            className="flex flex-wrap items-center gap-3"
          >
            <Link
              href="/prompts"
              className="tactile inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--fg)] px-5 py-2.5 text-sm font-medium text-[var(--bg)] hover:opacity-90"
            >
              <span>Explore Library</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-command-search'))}
              className="tactile inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-medium text-[var(--fg)] hover:border-[var(--accent)]"
            >
              <Search className="h-4 w-4 text-[var(--fg-muted)]" aria-hidden="true" />
              <span>Quick Search</span>
              <kbd className="rounded border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--fg-muted)]">
                Ctrl K
              </kbd>
            </button>
          </motion.div>

          {/* Live Stats Row */}
          <motion.dl
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...APPLE_SPRING, delay: 0.12 }}
            className="grid max-w-md grid-cols-3 gap-6 border-t border-[var(--border)] pt-6"
          >
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                Resources
              </dt>
              <dd className="mt-1 text-2xl font-semibold tracking-tight text-[var(--fg)]">
                {stats.totalItems}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                Categories
              </dt>
              <dd className="mt-1 text-2xl font-semibold tracking-tight text-[var(--fg)]">
                {stats.totalCategories}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                Skills Saved
              </dt>
              <dd className="mt-1 text-2xl font-semibold tracking-tight text-[var(--accent)]">
                {stats.countsByTab.skills}
              </dd>
            </div>
          </motion.dl>
        </div>

        {/* Interactive Spatial Artifact Deck */}
        <div
          className="lg:col-span-6"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          {/* Pillar switcher pills for the deck */}
          <div className="mb-4 flex flex-wrap items-center gap-1.5">
            {DECK_CARDS.map((card, idx) => {
              const Icon = card.icon;
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`tactile inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{card.label}</span>
                </button>
              );
            })}
          </div>

          <motion.div
            style={prefersReduced ? undefined : { rotateX, rotateY, transformPerspective: 1100 }}
            className="relative h-[320px] w-full sm:h-[340px]"
          >
            {DECK_CARDS.map((card, idx) => {
              const offset = (idx - activeIdx + DECK_CARDS.length) % DECK_CARDS.length;
              const isFront = offset === 0;
              const Icon = card.icon;

              return (
                <motion.div
                  key={card.key}
                  onClick={() => !isFront && setActiveIdx(idx)}
                  animate={{
                    y: offset * 14,
                    scale: 1 - offset * 0.04,
                    opacity: isFront ? 1 : Math.max(0.28, 0.8 - offset * 0.22),
                    zIndex: DECK_CARDS.length - offset,
                  }}
                  transition={APPLE_SPRING}
                  className={`absolute inset-x-0 top-0 rounded-2xl border bg-[var(--bg-elevated)] p-6 shadow-2xl ${
                    isFront
                      ? 'border-[var(--border-strong)]'
                      : 'cursor-pointer border-[var(--border)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                          {card.label}
                        </p>
                        <p className="text-sm font-semibold tracking-tight text-[var(--fg)]">
                          {card.title}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-[11px] text-[var(--fg-muted)]">
                      {card.badge}
                    </span>
                  </div>

                  <pre className="mt-4 overflow-hidden whitespace-pre-wrap rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 font-mono text-xs leading-relaxed text-[var(--fg)]">
                    {card.snippet}
                  </pre>

                  <div className="mt-4 flex items-center justify-between text-xs text-[var(--fg-muted)]">
                    <span className="font-mono">{card.meta}</span>
                    {isFront && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleDemoCopy(card.snippet);
                          }}
                          className="tactile inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 font-medium text-[var(--fg)] hover:border-[var(--border-strong)]"
                        >
                          {copiedDemo ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Try Copy</span>
                            </>
                          )}
                        </button>
                        <Link
                          href={card.href}
                          className="tactile inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 font-medium text-[var(--accent)] hover:opacity-90"
                        >
                          <span>Open {card.label}s</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
