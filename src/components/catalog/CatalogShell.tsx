'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Filter, Search, X } from 'lucide-react';
import { TAB_MAP } from '@/lib/constants';
import { ItemCard } from '@/components/catalog/ItemCard';
import type { CategoryWithCount, LibraryItem, SortKey, TabKey } from '@/lib/types';

interface CatalogShellProps {
  tab: TabKey;
  categories: CategoryWithCount[];
  items: LibraryItem[];
  total: number;
  allTags: string[];
  activeCategory?: string;
  activeTag?: string;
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
  activeCategory,
  activeTag,
  activeSearch,
  activeSort,
  page,
  pageSize,
}: CatalogShellProps) {
  const router = useRouter();
  const meta = TAB_MAP[tab];
  const [searchInput, setSearchInput] = useState(activeSearch ?? '');
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const totalAllInTab = categories.reduce((sum, c) => sum + c.item_count, 0) || total;

  const buildUrl = (overrides: {
    category?: string | null;
    tag?: string | null;
    q?: string | null;
    sort?: SortKey;
    page?: number;
  }) => {
    const params = new URLSearchParams();
    const cat = overrides.category === undefined ? activeCategory : overrides.category;
    const tag = overrides.tag === undefined ? activeTag : overrides.tag;
    const q = overrides.q === undefined ? activeSearch : overrides.q;
    const sort = overrides.sort ?? activeSort;
    const nextPage = overrides.page ?? 1;

    if (cat) params.set('category', cat);
    if (tag) params.set('tag', tag);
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Section Hero Banner (inspired by Kho Repo) */}
      <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-500/[0.08] blur-[70px]"
        />
        <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
          Open Library · {meta.label}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-4xl">
          {meta.label}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--fg-muted)]">
          {meta.description}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-6 border-t border-[var(--border)] pt-4 font-mono text-xs text-[var(--fg-muted)]">
          <span>
            <strong className="text-sm font-semibold text-[var(--fg)]">{total}</strong> matching
          </span>
          <span>
            <strong className="text-sm font-semibold text-[var(--fg)]">{categories.length}</strong>{' '}
            categories
          </span>
        </div>
      </div>

      {/* Horizontal Quick-Filter Category Pills (inspired by prompts.chat) */}
      <div
        aria-label="Quick category filter"
        className="mt-6 flex items-center gap-2 overflow-x-auto pb-2"
      >
        <Link
          href={buildUrl({ category: null, page: 1 })}
          className={`tactile shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium ${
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
              className={`tactile shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium ${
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

      {/* Main Split: Left Sub-Category Sidebar + Right Search & Card Grid */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Left Sidebar */}
        <aside className="hidden space-y-6 lg:col-span-3 lg:block">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
            <div className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Categories</span>
            </div>
            <ul className="space-y-1">
              <li>
                <Link
                  href={buildUrl({ category: null, page: 1 })}
                  className={`tactile flex items-center justify-between rounded-xl px-3 py-2 text-sm ${
                    !activeCategory
                      ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                      : 'text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]'
                  }`}
                >
                  <span>All {meta.shortLabel}</span>
                  <span className="font-mono text-xs opacity-75">{totalAllInTab}</span>
                </Link>
              </li>
              {categories.map((cat) => {
                const isActive = activeCategory === cat.slug;
                return (
                  <li key={cat.id}>
                    <Link
                      href={buildUrl({ category: cat.slug, page: 1 })}
                      className={`tactile flex items-center justify-between rounded-xl px-3 py-2 text-sm ${
                        isActive
                          ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                          : 'text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]'
                      }`}
                    >
                      <span className="truncate">{cat.name}</span>
                      <span className="font-mono text-xs opacity-75">{cat.item_count}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {allTags.length > 0 && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
              <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                Tags
              </p>
              <div className="flex flex-wrap gap-1.5">
                {allTags.slice(0, 24).map((tag) => {
                  const isActive = activeTag === tag;
                  return (
                    <Link
                      key={tag}
                      href={buildUrl({ tag: isActive ? null : tag, page: 1 })}
                      className={`tactile rounded-lg border px-2 py-1 font-mono text-[11px] ${
                        isActive
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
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
          {/* Search + Sort Bar */}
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
                className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] pl-10 pr-9 text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    router.push(buildUrl({ q: null, page: 1 }));
                  }}
                  aria-label="Clear filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[var(--fg-muted)] hover:text-[var(--fg)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </form>

            <select
              aria-label="Sort items"
              value={activeSort}
              onChange={(e) => router.push(buildUrl({ sort: e.target.value as SortKey, page: 1 }))}
              className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="newest">Newest first</option>
              <option value="most_copied">Most copied</option>
              <option value="az">Title A–Z</option>
            </select>
          </div>

          {/* Active Filter Chips */}
          {(activeCategory || activeTag || activeSearch) && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[var(--fg-muted)]">Active filters:</span>
              {activeCategory && (
                <Link
                  href={buildUrl({ category: null, page: 1 })}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1 text-[var(--accent)]"
                >
                  <span>{activeCategory}</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </Link>
              )}
              {activeTag && (
                <Link
                  href={buildUrl({ tag: null, page: 1 })}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[var(--accent)]"
                >
                  <span>#{activeTag}</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </Link>
              )}
              {activeSearch && (
                <Link
                  href={buildUrl({ q: null, page: 1 })}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--fg)]"
                >
                  <span>&ldquo;{activeSearch}&rdquo;</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </Link>
              )}
            </div>
          )}

          {/* Cards Grid */}
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] p-12 text-center">
              <p className="text-sm font-medium text-[var(--fg)]">
                No {meta.label.toLowerCase()} found here yet.
              </p>
              <p className="mt-1 text-xs text-[var(--fg-muted)]">
                Try clearing filters, or add new items from the Owner Admin panel.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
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
                className={`tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border)] px-3.5 py-2 ${
                  page <= 1
                    ? 'pointer-events-none opacity-40'
                    : 'bg-[var(--bg-elevated)] text-[var(--fg)] hover:border-[var(--border-strong)]'
                }`}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </Link>
              <span className="font-mono text-xs text-[var(--fg-muted)]">
                Page {page} of {totalPages}
              </span>
              <Link
                href={buildUrl({ page: Math.min(totalPages, page + 1) })}
                aria-disabled={page >= totalPages}
                className={`tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border)] px-3.5 py-2 ${
                  page >= totalPages
                    ? 'pointer-events-none opacity-40'
                    : 'bg-[var(--bg-elevated)] text-[var(--fg)] hover:border-[var(--border-strong)]'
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
