'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Cpu,
  LayoutGrid,
  Lightbulb,
  Lock,
  Moon,
  Search,
  Sparkles,
  Sun,
} from 'lucide-react';
import { TABS, type TabMeta } from '@/lib/constants';
import { APPLE_SPRING } from '@/lib/motion';
import { useTheme } from '@/components/ThemeProvider';

const TAB_ICONS: Record<TabMeta['icon'], React.ComponentType<{ className?: string }>> = {
  Sparkles,
  Cpu,
  LayoutGrid,
  Lightbulb,
};

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  const openSearch = () => {
    window.dispatchEvent(new CustomEvent('open-command-search'));
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--glass)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Wordmark */}
        <Link
          href="/"
          className="tactile flex items-center gap-2.5 rounded-xl px-1.5 py-1 text-sm font-semibold tracking-tight text-[var(--fg)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent)]">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-[15px] tracking-tight">Open Library</span>
        </Link>

        {/* Pillar Tabs with Apple-style spring active pill */}
        <nav
          aria-label="Library sections"
          className="hidden items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] p-1 md:flex"
        >
          {TABS.map((tab) => {
            const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
            const Icon = TAB_ICONS[tab.icon];
            return (
              <Link
                key={tab.key}
                href={tab.href}
                className={`tactile relative flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  active ? 'text-[var(--fg)]' : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="active-nav-pill"
                    transition={APPLE_SPRING}
                    className="absolute inset-0 -z-10 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-sm"
                  />
                )}
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tab.shortLabel}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search library (Ctrl+K)"
            className="tactile flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3 text-sm text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--fg-muted)] sm:inline">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="tactile flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/admin"
            aria-label="Owner admin panel"
            title="Owner Admin"
            className="tactile flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Mobile scrollable pillar tabs */}
      <nav
        aria-label="Mobile library sections"
        className="flex items-center gap-1.5 overflow-x-auto border-t border-[var(--border)] px-4 py-2 md:hidden"
      >
        {TABS.map((tab) => {
          const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          const Icon = TAB_ICONS[tab.icon];
          return (
            <Link
              key={tab.key}
              href={tab.href}
              className={`tactile flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--fg-muted)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
