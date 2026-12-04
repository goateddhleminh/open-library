'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Fuse from 'fuse.js';
import { motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { getItemHref, TAB_MAP, TABS } from '@/lib/constants';
import { APPLE_SPRING } from '@/lib/motion';
import type { SearchIndexItem } from '@/lib/queries';
import type { TabKey } from '@/lib/types';

export function CommandSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [indexItems, setIndexItems] = useState<SearchIndexItem[] | null>(null);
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
    if (!open) {
      setQuery('');
      setActiveIndex(0);
      return;
    }

    setTimeout(() => inputRef.current?.focus(), 20);

    if (indexItems !== null) return;

    let cancelled = false;
    setLoading(true);
    fetch('/api/search?index=1')
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((data: { items?: SearchIndexItem[] }) => {
        if (!cancelled) {
          setIndexItems(data.items ?? []);
        }
      })
      .catch(() => {
        if (!cancelled) setIndexItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, indexItems]);

  const fuse = useMemo(() => {
    if (!indexItems) return null;
    return new Fuse(indexItems, {
      keys: [
        { name: 'title', weight: 0.45 },
        { name: 'tags', weight: 0.2 },
        { name: 'tools', weight: 0.15 },
        { name: 'description', weight: 0.1 },
        { name: 'content', weight: 0.1 },
      ],
      threshold: 0.38,
      ignoreLocation: true,
      minMatchCharLength: 2,
    });
  }, [indexItems]);

  const { grouped, flatResults } = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed || !fuse) {
      return {
        grouped: [] as Array<{ tab: TabKey; label: string; items: SearchIndexItem[] }>,
        flatResults: [] as SearchIndexItem[],
      };
    }

    const matches = fuse.search(trimmed, { limit: 20 }).map((r) => r.item);
    const byTab = new Map<TabKey, SearchIndexItem[]>();
    for (const item of matches) {
      const list = byTab.get(item.tab) ?? [];
      list.push(item);
      byTab.set(item.tab, list);
    }

    const sections = TABS.filter((t) => byTab.has(t.key)).map((t) => ({
      tab: t.key,
      label: t.label,
      items: byTab.get(t.key)!,
    }));

    return {
      grouped: sections,
      flatResults: sections.flatMap((s) => s.items),
    };
  }, [query, fuse]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const navigate = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const total = query.trim() ? flatResults.length : TABS.length;
    if (!total) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % total);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + total) % total);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (query.trim() && flatResults[activeIndex]) {
        const chosen = flatResults[activeIndex];
        navigate(getItemHref(chosen.tab, chosen.slug));
      } else if (!query.trim() && TABS[activeIndex]) {
        navigate(TABS[activeIndex].href);
      }
    }
  };

  if (!open) return null;

  let runningFlatIndex = 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[10vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Search Open Library"
      onClick={() => setOpen(false)}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={APPLE_SPRING}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--fg-muted)]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search prompts, skills, designs, ideas..."
            aria-label="Search prompts, skills, designs, ideas"
            className="min-h-[36px] w-full bg-transparent text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close search"
            className="tactile flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-2">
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
                  className={`tactile flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm ${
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
            <p className="px-4 py-8 text-center text-sm text-[var(--fg-muted)]">
              Loading archive index...
            </p>
          ) : grouped.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-[var(--fg-muted)]">
              No fuzzy matches for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className="space-y-3 py-1">
              {grouped.map((group) => (
                <div key={group.tab} className="space-y-1">
                  <p className="px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                    {TAB_MAP[group.tab].label} ({group.items.length})
                  </p>
                  {group.items.map((item) => {
                    const currentFlatIdx = runningFlatIndex++;
                    const isActive = currentFlatIdx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigate(getItemHref(item.tab, item.slug))}
                        onMouseEnter={() => setActiveIndex(currentFlatIdx)}
                        className={`tactile flex min-h-[44px] w-full cursor-pointer items-start justify-between gap-3 rounded-lg px-3 py-2.5 text-left ${
                          isActive ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--bg-subtle)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-[var(--fg)]">
                            {item.title}
                          </div>
                          <div className="truncate text-xs text-[var(--fg-muted)]">
                            {item.description}
                          </div>
                        </div>
                        {item.category_name && (
                          <span className="shrink-0 rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[10px] text-[var(--fg-muted)]">
                            {item.category_name}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
