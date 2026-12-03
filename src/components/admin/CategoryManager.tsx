'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { TABS } from '@/lib/constants';
import { deleteCategoryAction, upsertCategoryAction } from '@/app/admin/actions';
import type { Category, TabKey } from '@/lib/types';

export function CategoryManager({
  categories,
  onChanged,
}: {
  categories: Category[];
  onChanged: () => void;
}) {
  const [activeTab, setActiveTab] = useState<TabKey>('prompts');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = categories.filter((c) => c.tab === activeTab);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setError(null);
    const res = await upsertCategoryAction({
      tab: activeTab,
      name: name.trim(),
      sort_order: filtered.length + 1,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? 'Could not add category.');
      return;
    }
    setName('');
    onChanged();
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    await deleteCategoryAction(id);
    setBusy(false);
    onChanged();
  };

  return (
    <div className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveTab(t.key)}
            className={`tactile cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium ${
              activeTab === t.key
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--fg-muted)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={`Add new sub-category under ${activeTab}...`}
          className="min-h-[42px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--fg)]"
        />
        <button
          type="submit"
          disabled={busy || !name.trim()}
          className="tactile inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--fg)] px-4 text-sm font-medium text-[var(--bg)] disabled:opacity-40"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add</span>
        </button>
      </form>

      {error && <p className="text-xs text-red-400">{error}</p>}

      <ul className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)]">
        {filtered.length === 0 ? (
          <li className="px-4 py-6 text-center text-xs text-[var(--fg-muted)]">
            No sub-categories under {activeTab} yet.
          </li>
        ) : (
          filtered.map((cat) => (
            <li key={cat.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <div>
                <span className="font-medium text-[var(--fg)]">{cat.name}</span>
                <span className="ml-2 font-mono text-xs text-[var(--fg-muted)]">/{cat.slug}</span>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDelete(cat.id)}
                aria-label={`Delete ${cat.name}`}
                className="tactile flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--fg-muted)] hover:bg-red-500/10 hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
