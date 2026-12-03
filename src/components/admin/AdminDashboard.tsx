'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Download,
  FileUp,
  FolderTree,
  Layers,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { TABS } from '@/lib/constants';
import { deleteItemAction, signOutAdminAction } from '@/app/admin/actions';
import { ItemFormModal } from '@/components/admin/ItemFormModal';
import { BulkImportModal } from '@/components/admin/BulkImportModal';
import { CategoryManager } from '@/components/admin/CategoryManager';
import type { Category, LibraryItem, TabKey } from '@/lib/types';

interface AdminDashboardProps {
  ownerEmail: string;
  initialItems: LibraryItem[];
  initialCategories: Category[];
}

export function AdminDashboard({
  ownerEmail,
  initialItems,
  initialCategories,
}: AdminDashboardProps) {
  const router = useRouter();
  const [section, setSection] = useState<'items' | 'categories'>('items');
  const [tabFilter, setTabFilter] = useState<TabKey | 'all'>('all');
  const [search, setSearch] = useState('');
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<LibraryItem | null>(null);
  const [showBulkModal, setShowBulkModal] = useState(false);

  const visibleItems = initialItems.filter((item) => {
    if (tabFilter !== 'all' && item.tab !== tabFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}" permanently?`)) return;
    await deleteItemAction(id);
    router.refresh();
  };

  const handleSignOut = async () => {
    await signOutAdminAction();
    router.push('/');
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
            Owner Console · {ownerEmail}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--fg)]">
            Open Library Admin
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setShowItemModal(true);
            }}
            className="tactile inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--fg)] px-4 text-sm font-medium text-[var(--bg)] hover:opacity-90"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Item</span>
          </button>

          <button
            type="button"
            onClick={() => setShowBulkModal(true)}
            className="tactile inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] px-4 text-sm font-medium text-[var(--accent)]"
          >
            <FileUp className="h-4 w-4" aria-hidden="true" />
            <span>Bulk Import</span>
          </button>

          <a
            href="/api/admin/export"
            className="tactile inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 text-sm font-medium text-[var(--fg)]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Backup JSON</span>
          </a>

          <button
            type="button"
            onClick={() => void handleSignOut()}
            aria-label="Sign out"
            className="tactile flex h-[42px] w-[42px] cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Section Switcher */}
      <div className="mt-6 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSection('items')}
          className={`tactile inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border px-4 text-sm font-medium ${
            section === 'items'
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]'
          }`}
        >
          <Layers className="h-4 w-4" aria-hidden="true" />
          <span>Items ({initialItems.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSection('categories')}
          className={`tactile inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border px-4 text-sm font-medium ${
            section === 'categories'
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]'
          }`}
        >
          <FolderTree className="h-4 w-4" aria-hidden="true" />
          <span>Sub-Categories ({initialCategories.length})</span>
        </button>
      </div>

      {section === 'categories' ? (
        <div className="mt-6">
          <CategoryManager categories={initialCategories} onChanged={() => router.refresh()} />
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search your items..."
                className="min-h-[42px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] pl-10 pr-3 text-sm text-[var(--fg)]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setTabFilter('all')}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium ${
                  tabFilter === 'all'
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]'
                }`}
              >
                All
              </button>
              {TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTabFilter(t.key)}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium ${
                    tabFilter === t.key
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]'
                  }`}
                >
                  {t.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--bg-subtle)] font-mono text-xs text-[var(--fg-muted)]">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Tab</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Copies</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {visibleItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-xs text-[var(--fg-muted)]">
                      No items match your filter. Click &ldquo;New Item&rdquo; or &ldquo;Bulk Import&rdquo; to publish.
                    </td>
                  </tr>
                ) : (
                  visibleItems.map((item) => (
                    <tr key={item.id} className="hover:bg-[var(--bg-subtle)]">
                      <td className="px-4 py-3">
                        <div className="font-medium text-[var(--fg)]">{item.title}</div>
                        <div className="font-mono text-xs text-[var(--fg-muted)]">/{item.slug}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs uppercase text-[var(--fg-muted)]">
                        {item.tab}
                      </td>
                      <td className="px-4 py-3 text-xs text-[var(--fg-muted)]">
                        {item.category_name ?? '—'}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[var(--fg-muted)]">
                        {item.copy_count}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingItem(item);
                              setShowItemModal(true);
                            }}
                            aria-label={`Edit ${item.title}`}
                            className="tactile flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--fg-muted)] hover:bg-[var(--bg)] hover:text-[var(--fg)]"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(item.id, item.title)}
                            aria-label={`Delete ${item.title}`}
                            className="tactile flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--fg-muted)] hover:bg-red-500/10 hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showItemModal && (
        <ItemFormModal
          categories={initialCategories}
          editingItem={editingItem}
          onClose={() => setShowItemModal(false)}
          onSaved={() => {
            setShowItemModal(false);
            router.refresh();
          }}
        />
      )}

      {showBulkModal && (
        <BulkImportModal
          categories={initialCategories}
          existingSlugs={initialItems.map((i) => i.slug)}
          onClose={() => setShowBulkModal(false)}
          onImported={() => {
            setShowBulkModal(false);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
