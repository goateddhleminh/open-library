'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Plus, Search, X } from 'lucide-react';
import { COMMON_TOOLS, SUBMIT_ISSUE_URL, TAB_MAP } from '@/lib/constants';
import { ItemCard } from '@/components/catalog/ItemCard';
import type { CategoryWithCount, LibraryItem, SortKey, TabKey } from '@/lib/types';

interface CatalogShellProps {
  tab: TabKey;
  categories: CategoryWithCount[];
  items: LibraryItem[];
  total: number;
  allTags: string[];
  allTools: string[];
  activeCategory?: string;
  activeTag?: string;
  activeTool?: string;
  activeSearch?: string;
  activeSort: SortKey;
  page: number;
  pageSize: number;
}

export function CatalogShell({
  tab,
  categories,
  items,
  total,
  allTags,
  allTools,
  activeCategory,
  activeTag,
  activeTool,
  activeSearch,
  activeSort,
  page,
  pageSize,
}: CatalogShellProps) {
  const router = useRouter();
  const meta = TAB_MAP[tab];
  const [searchInput, setSearchInput] = useState(activeSearch ?? '');
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const toolOptions = Array.from(new Set([...COMMON_TOOLS, ...allTools]));

  const buildUrl = (overrides: {
    category?: string | null;
    tag?: string | null;
    tool?: string | null;
    q?: string | null;
    sort?: SortKey;
    page?: number;
  }) => {
    const params = new URLSearchParams();
    const cat = overrides.category === undefined ? activeCategory : overrides.category;
    const tag = overrides.tag === undefined ? activeTag : overrides.tag;
    const tool = overrides.tool === undefined ? activeTool : overrides.tool;
    const q = overrides.q === undefined ? activeSearch : overrides.q;
    const sort = overrides.sort ?? activeSort;
    const nextPage = overrides.page ?? 1;

    if (cat) params.set('category', cat);
    if (tag) params.set('tag', tag);
    if (tool) params.set('tool', tool);
    if (q) params.set('q', q);
    if (sort && sort !== 'newest') params.set('sort', sort);
    if (nextPage > 1) params.set('page', String(nextPage));

    const qs = params.toString();
    return qs ? `${meta.href}?${qs}` : meta.href;
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(buildUrl({ q: searchInput.trim() || null, page: 1 }));
  };

  const hasFilters = Boolean(activeCategory || activeTag || activeTool || activeSearch);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Clean Editorial Section Header */}
      <div className="flex flex-col gap-3 border-b border-[var(--border-strong)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-4xl tracking-tight text-[var(--fg)] sm:text-5xl">
            {meta.label}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--fg-muted)]">
            {meta.description}
          </p>
        </div>
        <p className="shrink-0 font-mono text-xs text-[var(--fg-muted)] tabular-nums">
          {total} {total === 1 ? 'entry' : 'entries'} · {categories.length} categories
        </p>
      </div>

      {/* Horizontal Quick-Filter Category Strip */}
      <div
        aria-label="Quick category filter"
        className="mt-5 flex items-center gap-1.5 overflow-x-auto pb-2"
      >
        <Link
          href={buildUrl({ category: null, page: 1 })}
          className={`tactile inline-flex min-h-[44px] shrink-0 items-center rounded-md border px-3.5 py-2 text-xs font-medium ${
            !activeCategory
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]'
          }`}
        >
          All Categories
        </Link>
        {categories.map((cat) => {
          const isActive = activeCategory === cat.slug;
          return (
            <Link
              key={cat.id}
              href={buildUrl({ category: cat.slug, page: 1 })}
              className={`tactile inline-flex min-h-[44px] shrink-0 items-center rounded-md border px-3.5 py-2 text-xs font-medium ${
                isActive
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]'
              }`}
            >
              {cat.name}
            </Link>
          );
        })}
      </div>

      {/* Main Split: Left Sub-Category Index + Right Search & Cards */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Left Sidebar */}
        <aside className="hidden space-y-8 lg:col-span-3 lg:block">
          <div>
            <p className="mb-2.5 text-xs font-semibold text-[var(--fg)]">Categories</p>
            <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
              <li>
                <Link
                  href={buildUrl({ category: null, page: 1 })}
                  className={`flex min-h-[44px] items-center justify-between px-2 py-2.5 text-sm transition-colors ${
                    !activeCategory
                      ? 'bg-[var(--bg-elevated)] font-medium text-[var(--accent)]'
                      : 'text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]'
                  }`}
                >
                  <span>All {meta.shortLabel}</span>
                  <span className="font-mono text-xs tabular-nums">{total}</span>
                </Link>
              </li>
              {categories.map((cat) => {
                const isActive = activeCategory === cat.slug;
                return (
                  <li key={cat.id}>
                    <Link
                      href={buildUrl({ category: cat.slug, page: 1 })}
                      className={`flex min-h-[44px] items-center justify-between px-2 py-2.5 text-sm transition-colors ${
                        isActive
                          ? 'bg-[var(--bg-elevated)] font-medium text-[var(--accent)]'
                          : 'text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]'
                      }`}
                    >
                      <span className="truncate">{cat.name}</span>
                      <span className="font-mono text-xs tabular-nums">{cat.item_count}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {allTags.length > 0 && (
            <div>
              <p className="mb-2.5 text-xs font-semibold text-[var(--fg)]">Tags</p>
              <div className="flex flex-wrap gap-1.5">
                {allTags.slice(0, 24).map((tag) => {
                  const isActive = activeTag === tag;
                  return (
                    <Link
                      key={tag}
                      href={buildUrl({ tag: isActive ? null : tag, page: 1 })}
                      className={`tactile rounded-md border px-2.5 py-1.5 font-mono text-[11px] ${
                        isActive
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
                      }`}
                    >
                      #{tag}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </aside>

        {/* Right Content Area */}
        <div className="space-y-6 lg:col-span-9">
          {/* Search + Tool Filter + Sort Bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <form onSubmit={handleSearchSubmit} className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={`Filter ${meta.label.toLowerCase()}...`}
                aria-label={`Filter ${meta.label.toLowerCase()}`}
                className="min-h-[44px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] pl-10 pr-10 text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    router.push(buildUrl({ q: null, page: 1 }));
                  }}
                  aria-label="Clear filter"
                  className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[var(--fg-muted)] hover:text-[var(--fg)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </form>

            <div className="flex flex-wrap gap-2 sm:flex-nowrap">
              <select
                aria-label="Filter by AI tool"
                value={activeTool ?? ''}
                onChange={(e) => router.push(buildUrl({ tool: e.target.value || null, page: 1 }))}
                className="min-h-[44px] flex-1 cursor-pointer rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none sm:flex-none"
              >
                <option value="">All AI tools</option>
                {toolOptions.map((tool) => (
                  <option key={tool} value={tool}>
                    {tool}
                  </option>
                ))}
              </select>

              <select
                aria-label="Sort items"
                value={activeSort}
                onChange={(e) => router.push(buildUrl({ sort: e.target.value as SortKey, page: 1 }))}
                className="min-h-[44px] flex-1 cursor-pointer rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none sm:flex-none"
              >
                <option value="newest">Newest first</option>
                <option value="most_copied">Most copied</option>
                <option value="az">Title A–Z</option>
              </select>
            </div>
          </div>

          {/* Active Filter Chips */}
          {hasFilters && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[var(--fg-muted)]">Filtered by:</span>
              {activeCategory && (
                <Link
                  href={buildUrl({ category: null, page: 1 })}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1 text-[var(--accent)]"
                >
                  <span>{activeCategory}</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </Link>
              )}
              {activeTool && (
                <Link
                  href={buildUrl({ tool: null, page: 1 })}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[var(--accent)]"
                >
                  <span>{activeTool}</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </Link>
              )}
              {activeTag && (
                <Link
                  href={buildUrl({ tag: null, page: 1 })}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[var(--accent)]"
                >
                  <span>#{activeTag}</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </Link>
              )}
              {activeSearch && (
                <Link
                  href={buildUrl({ q: null, page: 1 })}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--fg)]"
                >
                  <span>&ldquo;{activeSearch}&rdquo;</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </Link>
              )}
            </div>
          )}

          {/* Cards Grid or Friendly Visitor Empty State */}
          {items.length === 0 ? (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-10 text-center">
              <p className="text-sm font-medium text-[var(--fg)]">
                {hasFilters
                  ? `No ${meta.label.toLowerCase()} match your current filters.`
                  : `No ${meta.label.toLowerCase()} shelved here yet.`}
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[var(--fg-muted)]">
                {hasFilters
                  ? 'Try clearing a filter or searching across all sections with Ctrl+K.'
                  : 'Know a great prompt, skill, design reference, or idea for this section? Share it with the community.'}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                {hasFilters && (
                  <Link
                    href={meta.href}
                    className="tactile inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-4 text-xs font-medium text-[var(--fg)] hover:border-[var(--fg)]"
                  >
                    Clear filters
                  </Link>
                )}
                <a
                  href={SUBMIT_ISSUE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="tactile inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 text-xs font-medium text-[var(--accent-fg)] hover:opacity-95"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Submit a prompt</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[var(--border)] pt-6 text-sm">
              <Link
                href={buildUrl({ page: Math.max(1, page - 1) })}
                aria-disabled={page <= 1}
                className={`tactile inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-strong)] px-3.5 py-2 ${
                  page <= 1
                    ? 'pointer-events-none opacity-40'
                    : 'bg-[var(--bg-elevated)] text-[var(--fg)] hover:border-[var(--fg)]'
                }`}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </Link>
              <span className="font-mono text-xs text-[var(--fg-muted)] tabular-nums">
                Page {page} of {totalPages}
              </span>
              <Link
                href={buildUrl({ page: Math.min(totalPages, page + 1) })}
                aria-disabled={page >= totalPages}
                className={`tactile inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-strong)] px-3.5 py-2 ${
                  page >= totalPages
                    ? 'pointer-events-none opacity-40'
                    : 'bg-[var(--bg-elevated)] text-[var(--fg)] hover:border-[var(--fg)]'
                }`}
              >
                <span>Next</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
