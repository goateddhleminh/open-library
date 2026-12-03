'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { TABS } from '@/lib/constants';
import { APPLE_SPRING } from '@/lib/motion';
import type { LibraryItem } from '@/lib/types';

export function CommandSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onCustomOpen = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-command-search', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-command-search', onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
      setResults([]);
      setActiveIndex(0);
    }
  }, [open]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as { items?: LibraryItem[] };
          setResults(data.items ?? []);
          setActiveIndex(0);
        }
      } catch {
        // Ignore aborted requests
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const navigate = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const total = query.trim() ? results.length : TABS.length;
    if (!total) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % total);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + total) % total);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (query.trim() && results[activeIndex]) {
        navigate(`/item/${results[activeIndex].slug}`);
      } else if (!query.trim() && TABS[activeIndex]) {
        navigate(TABS[activeIndex].href);
      }
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Search Open Library"
      onClick={() => setOpen(false)}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={APPLE_SPRING}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl"
      >
            <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--fg-muted)]" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Search prompts, skills, designs, ideas..."
                className="w-full bg-transparent text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close search"
                className="tactile flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2">
              {!query.trim() ? (
                <div className="space-y-1">
                  <p className="px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                    Jump to section
                  </p>
                  {TABS.map((tab, idx) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => navigate(tab.href)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`tactile flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm ${
                        activeIndex === idx
                          ? 'bg-[var(--accent-soft)] text-[var(--fg)]'
                          : 'text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <div>
                        <div className="font-medium text-[var(--fg)]">{tab.label}</div>
                        <div className="text-xs text-[var(--fg-muted)]">{tab.tagline}</div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[var(--fg-muted)]" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              ) : loading ? (
                <p className="px-4 py-8 text-center text-sm text-[var(--fg-muted)]">Searching...</p>
              ) : results.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-[var(--fg-muted)]">
                  No matches for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                <div className="space-y-1">
                  {results.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(`/item/${item.slug}`)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`tactile flex w-full cursor-pointer items-start justify-between gap-3 rounded-xl px-3 py-2.5 text-left ${
                        activeIndex === idx ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-[var(--fg)]">{item.title}</div>
                        <div className="truncate text-xs text-[var(--fg-muted)]">{item.description}</div>
                      </div>
                      <span className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--fg-muted)]">
                        {item.tab}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
      </motion.div>
    </div>
  );
}
