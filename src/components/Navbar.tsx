'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Moon, Plus, Search, Sun } from 'lucide-react';
import { SUBMIT_ISSUE_URL, TABS } from '@/lib/constants';
import { APPLE_SPRING } from '@/lib/motion';
import { BrandMark } from '@/components/BrandMark';
import { useTheme } from '@/components/ThemeProvider';

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  const openSearch = () => {
    window.dispatchEvent(new CustomEvent('open-command-search'));
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--glass)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-end justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo + Wordmark */}
        <Link
          href="/"
          className="tactile flex h-16 shrink-0 items-center gap-2.5 text-[var(--fg)]"
        >
          <BrandMark className="h-7 w-7 shrink-0" />
          <span className="font-serif text-[22px] leading-none tracking-tight">
            Open Library
          </span>
        </Link>

        {/* Archival Folder-Tab Navigation */}
        <nav
          aria-label="Library sections"
          className="hidden items-end gap-1 md:flex"
        >
          {TABS.map((tab) => {
            const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
            return (
              <Link
                key={tab.key}
                href={tab.href}
                prefetch={true}
                className={`tactile relative flex h-11 items-center rounded-t-lg border-x border-t px-4 text-sm font-medium transition-colors ${
                  active
                    ? '-mb-px border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--accent)]'
                    : 'border-transparent text-[var(--fg-muted)] hover:text-[var(--fg)]'
                }`}
              >
                <span>{tab.shortLabel}</span>
                {active && (
                  <motion.span
                    layoutId="active-folio-tab"
                    transition={APPLE_SPRING}
                    className="absolute inset-x-0 -top-px h-[2px] rounded-t-full bg-[var(--accent)]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Utility Controls (no /admin link in public navbar) */}
        <div className="flex h-16 items-center gap-1.5">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search library (Ctrl+K)"
            className="tactile flex h-11 min-w-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-xs font-medium text-[var(--fg-muted)] hover:border-[var(--fg)] hover:text-[var(--fg)]"
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--fg-muted)] lg:inline">
              Ctrl K
            </kbd>
          </button>

          <a
            href={SUBMIT_ISSUE_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Submit a new entry via GitHub"
            className="tactile hidden h-11 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 text-xs font-medium text-[var(--accent-fg)] hover:opacity-95 sm:inline-flex"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Submit</span>
          </a>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="tactile flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile folder tabs */}
      <nav
        aria-label="Mobile library sections"
        className="flex items-center gap-1 overflow-x-auto border-t border-[var(--border)] bg-[var(--bg)] px-4 pt-1.5 md:hidden"
      >
        {TABS.map((tab) => {
          const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <Link
              key={tab.key}
              href={tab.href}
              className={`flex min-h-[44px] shrink-0 items-center rounded-t-md border-x border-t px-3.5 py-2 text-xs font-medium ${
                active
                  ? '-mb-px border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--accent)]'
                  : 'border-transparent text-[var(--fg-muted)]'
              }`}
            >
              {tab.shortLabel}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
