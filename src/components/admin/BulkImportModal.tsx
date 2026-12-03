'use client';

import { useState } from 'react';
import { FileUp, Loader2, Upload, X } from 'lucide-react';
import { TABS } from '@/lib/constants';
import { parseJsonBackup, parseMarkdownFiles } from '@/lib/bulk-import';
import { bulkUpsertItemsAction } from '@/app/admin/actions';
import type { Category, ItemInput, TabKey } from '@/lib/types';

interface BulkImportModalProps {
  categories: Category[];
  existingSlugs: string[];
  onClose: () => void;
  onImported: () => void;
}

export function BulkImportModal({
  categories,
  existingSlugs,
  onClose,
  onImported,
}: BulkImportModalProps) {
  const [mode, setMode] = useState<'markdown' | 'json'>('markdown');
  const [tab, setTab] = useState<TabKey>('skills');
  const [categoryId, setCategoryId] = useState<string>('');
  const [previewItems, setPreviewItems] = useState<ItemInput[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [importing, setImporting] = useState(false);

  const tabCategories = categories.filter((c) => c.tab === tab);

  const handleMarkdownFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrors([]);

    const entries = await Promise.all(
      Array.from(fileList).map(async (file) => ({
        name: file.name,
        content: await file.text(),
      }))
    );

    const parsed = parseMarkdownFiles(
      entries,
      { tab, category_id: categoryId || null },
      new Set(existingSlugs)
    );
    setPreviewItems(parsed);
  };

  const handleJsonFile = async (file: File | null) => {
    if (!file) return;
    const text = await file.text();
    const { items, errors: parseErrors } = parseJsonBackup(text);
    setPreviewItems(items);
    setErrors(parseErrors);
  };

  const handleImport = async () => {
    if (previewItems.length === 0) return;
    setImporting(true);
    setErrors([]);

    const res = await bulkUpsertItemsAction(previewItems);
    setImporting(false);

    if (!res.ok) {
      setErrors([res.error ?? 'Bulk import failed.']);
      return;
    }
    onImported();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Bulk import resources"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
          <h2 className="text-lg font-semibold text-[var(--fg)]">Bulk Import</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bulk import"
            className="tactile flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="mt-4 inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('markdown');
              setPreviewItems([]);
              setErrors([]);
            }}
            className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-medium ${
              mode === 'markdown'
                ? 'bg-[var(--bg-elevated)] text-[var(--fg)] shadow-sm'
                : 'text-[var(--fg-muted)]'
            }`}
          >
            Multiple .md / SKILL.md Files
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('json');
              setPreviewItems([]);
              setErrors([]);
            }}
            className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-medium ${
              mode === 'json'
                ? 'bg-[var(--bg-elevated)] text-[var(--fg)] shadow-sm'
                : 'text-[var(--fg-muted)]'
            }`}
          >
            JSON Backup Restore
          </button>
        </div>

        {mode === 'markdown' ? (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs font-medium text-[var(--fg-muted)]">
                <span>Default Target Tab</span>
                <select
                  value={tab}
                  onChange={(e) => {
                    setTab(e.target.value as TabKey);
                    setCategoryId('');
                  }}
                  className="min-h-[40px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
                >
                  {TABS.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1 text-xs font-medium text-[var(--fg-muted)]">
                <span>Default Sub-Category</span>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="min-h-[40px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
                >
                  <option value="">Uncategorized</option>
                  {tabCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] p-8 text-center hover:border-[var(--accent)]">
              <FileUp className="h-7 w-7 text-[var(--accent)]" aria-hidden="true" />
              <span className="mt-2 text-sm font-medium text-[var(--fg)]">
                Select one or more .md / .txt files
              </span>
              <span className="mt-1 text-xs text-[var(--fg-muted)]">
                YAML frontmatter (title, description, tags, source_author) is auto-extracted
              </span>
              <input
                type="file"
                multiple
                accept=".md,.markdown,.txt"
                className="hidden"
                onChange={(e) => void handleMarkdownFiles(e.target.files)}
              />
            </label>
          </div>
        ) : (
          <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] p-8 text-center hover:border-[var(--accent)]">
            <Upload className="h-7 w-7 text-[var(--accent)]" aria-hidden="true" />
            <span className="mt-2 text-sm font-medium text-[var(--fg)]">
              Select an Open Library .json backup file
            </span>
            <span className="mt-1 text-xs text-[var(--fg-muted)]">
              Existing items with matching slugs will be safely updated (upsert)
            </span>
            <input
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => void handleJsonFile(e.target.files?.[0] ?? null)}
            />
          </label>
        )}

        {errors.length > 0 && (
          <div className="mt-4 space-y-1 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
            {errors.map((err, i) => (
              <p key={i}>{err}</p>
            ))}
          </div>
        )}

        {previewItems.length > 0 && (
          <div className="mt-5">
            <p className="mb-2 font-mono text-xs text-[var(--fg-muted)]">
              Ready to publish {previewItems.length}{' '}
              {previewItems.length === 1 ? 'item' : 'items'}:
            </p>
            <div className="max-h-56 overflow-y-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border)] bg-[var(--bg-subtle)] font-mono text-[11px] text-[var(--fg-muted)]">
                  <tr>
                    <th className="px-3 py-2">Title</th>
                    <th className="px-3 py-2">Tab</th>
                    <th className="px-3 py-2">Slug</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {previewItems.map((it) => (
                    <tr key={it.slug}>
                      <td className="px-3 py-2 font-medium text-[var(--fg)]">{it.title}</td>
                      <td className="px-3 py-2 font-mono text-[var(--fg-muted)]">{it.tab}</td>
                      <td className="px-3 py-2 font-mono text-[var(--fg-muted)]">{it.slug}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-end gap-2 border-t border-[var(--border)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="tactile min-h-[42px] cursor-pointer rounded-xl border border-[var(--border)] px-4 text-sm text-[var(--fg-muted)]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={importing || previewItems.length === 0}
            onClick={handleImport}
            className="tactile inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[var(--fg)] px-5 text-sm font-medium text-[var(--bg)] disabled:opacity-40"
          >
            {importing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>Import {previewItems.length} Publicly</span>
          </button>
        </div>
      </div>
    </div>
  );
}
