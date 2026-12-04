'use client';

import { useState } from 'react';
import { DownloadCloud, ImagePlus, Loader2, X } from 'lucide-react';
import { COMMON_TOOLS, TABS } from '@/lib/constants';
import { compressImageToWebP, validateImageFile } from '@/lib/image-compress';
import { upsertItemAction } from '@/app/admin/actions';
import type { Category, IdeaStatus, LibraryItem, TabKey } from '@/lib/types';

interface ItemFormModalProps {
  categories: Category[];
  editingItem: LibraryItem | null;
  onClose: () => void;
  onSaved: () => void;
}

export function ItemFormModal({
  categories,
  editingItem,
  onClose,
  onSaved,
}: ItemFormModalProps) {
  const [tab, setTab] = useState<TabKey>(editingItem?.tab ?? 'prompts');
  const [categoryId, setCategoryId] = useState<string>(editingItem?.category_id ?? '');
  const [title, setTitle] = useState(editingItem?.title ?? '');
  const [description, setDescription] = useState(editingItem?.description ?? '');
  const [content, setContent] = useState(editingItem?.content ?? '');
  const [tagsText, setTagsText] = useState((editingItem?.tags ?? []).join(', '));
  const [toolsText, setToolsText] = useState((editingItem?.tools ?? []).join(', '));
  const [sourceUrl, setSourceUrl] = useState(editingItem?.source_url ?? '');
  const [sourceAuthor, setSourceAuthor] = useState(editingItem?.source_author ?? '');
  const [license, setLicense] = useState(editingItem?.license ?? '');
  const [previewImageUrl, setPreviewImageUrl] = useState(editingItem?.preview_image_url ?? '');
  const [liveUrl, setLiveUrl] = useState(editingItem?.live_url ?? '');
  const [status, setStatus] = useState<IdeaStatus>(editingItem?.status ?? 'spark');
  const [isFeatured, setIsFeatured] = useState(editingItem?.is_featured ?? false);

  const [githubUrlInput, setGithubUrlInput] = useState('');
  const [fetchingGitHub, setFetchingGitHub] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tabCategories = categories.filter((c) => c.tab === tab);

  const handleGitHubAutoFetch = async () => {
    if (!githubUrlInput.trim()) return;
    setFetchingGitHub(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/github-fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: githubUrlInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to fetch from GitHub.');
        return;
      }
      if (data.title) setTitle(data.title);
      if (data.description) setDescription(data.description);
      if (data.content) setContent(data.content);
      if (data.source_url) setSourceUrl(data.source_url);
      if (data.source_author) setSourceAuthor(data.source_author);
      if (data.license) setLicense(data.license);
      if (Array.isArray(data.tags) && data.tags.length > 0) {
        setTagsText(data.tags.join(', '));
      }
    } catch {
      setError('Network error while fetching GitHub file.');
    } finally {
      setFetchingGitHub(false);
    }
  };

  const handleImageUpload = async (file: File | null) => {
    if (!file) return;
    const check = validateImageFile(file);
    if (!check.ok) {
      setError(check.error);
      return;
    }

    setUploadingImg(true);
    setError(null);
    try {
      const webpBlob = await compressImageToWebP(file, 1600, 0.82);
      const formData = new FormData();
      formData.append('file', new File([webpBlob], 'preview.webp', { type: 'image/webp' }));
      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? 'Failed to upload compressed image.');
        return;
      }
      setPreviewImageUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to compress/upload image.');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const result = await upsertItemAction({
      id: editingItem?.id,
      slug: editingItem?.slug,
      tab,
      category_id: categoryId || null,
      title,
      description,
      content,
      tags: tagsText.split(',').map((s) => s.trim()).filter(Boolean),
      tools: toolsText.split(',').map((s) => s.trim()).filter(Boolean),
      source_url: sourceUrl || null,
      source_author: sourceAuthor || null,
      license: license || null,
      preview_image_url: previewImageUrl || null,
      live_url: liveUrl || null,
      status: tab === 'ideas' ? status : null,
      is_featured: isFeatured,
    });

    setSaving(false);
    if (!result.ok) {
      setError(result.error ?? 'Could not save item.');
      return;
    }
    onSaved();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={editingItem ? 'Edit item' : 'Add new item'}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
          <h2 className="text-lg font-semibold text-[var(--fg)]">
            {editingItem ? 'Edit Resource' : 'Post New Resource'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="tactile flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Tab & Category */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
              <span>Section Tab</span>
              <select
                value={tab}
                onChange={(e) => {
                  setTab(e.target.value as TabKey);
                  setCategoryId('');
                }}
                className="min-h-[42px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              >
                {TABS.map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
              <span>Sub-Category</span>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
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

          {/* GitHub SKILL.md Auto-Import bar */}
          {tab === 'skills' && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5">
              <p className="text-xs font-medium text-[var(--fg)]">
                Auto-import from GitHub (repo or SKILL.md URL)
              </p>
              <div className="mt-2 flex gap-2">
                <input
                  type="url"
                  value={githubUrlInput}
                  onChange={(e) => setGithubUrlInput(e.target.value)}
                  placeholder="https://github.com/owner/repo or .../blob/main/SKILL.md"
                  className="min-h-[40px] flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--fg)]"
                />
                <button
                  type="button"
                  onClick={handleGitHubAutoFetch}
                  disabled={fetchingGitHub}
                  className="tactile inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-3 text-xs font-medium text-[var(--accent)] disabled:opacity-50"
                >
                  {fetchingGitHub ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <DownloadCloud className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>Fetch</span>
                </button>
              </div>
            </div>
          )}

          {/* Title & Description */}
          <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
            <span>Title *</span>
            <input
              required
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Apple Fluid Motion Guidelines"
              className="min-h-[42px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
            />
          </label>

          <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
            <span>Short Description *</span>
            <input
              required
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="1–2 sentence summary displayed on the card"
              className="min-h-[42px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
            />
          </label>

          {/* Main Content */}
          <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
            <span>
              {tab === 'skills'
                ? 'Full SKILL.md Markdown *'
                : tab === 'prompts'
                  ? 'Prompt Template * (wrap variables in [brackets])'
                  : 'Content / Recipe / Notes *'}
            </span>
            <textarea
              required
              rows={7}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs leading-relaxed text-[var(--fg)]"
            />
          </label>

          {/* Design Screenshot Upload (auto WebP compressed) */}
          {(tab === 'designs' || tab === 'prompts') && (
            <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--fg)]">
                  Preview Screenshot (auto-compressed to WebP)
                </span>
                <label className="tactile inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-xs font-medium text-[var(--fg)]">
                  {uploadingImg ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{uploadingImg ? 'Compressing...' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/avif"
                    className="hidden"
                    onChange={(e) => void handleImageUpload(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>
              <input
                type="url"
                value={previewImageUrl}
                onChange={(e) => setPreviewImageUrl(e.target.value)}
                placeholder="Or paste an existing image URL"
                className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--fg)]"
              />
            </div>
          )}

          {/* Tags & Tools */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
              <span>Tags (comma-separated)</span>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="animation, tailwind, landing"
                className="min-h-[40px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
            </label>

            <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
              <span>AI Tools ({COMMON_TOOLS.slice(0, 4).join(', ')}...)</span>
              <input
                type="text"
                value={toolsText}
                onChange={(e) => setToolsText(e.target.value)}
                placeholder="Claude, Cursor, Gemini"
                className="min-h-[40px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
            </label>
          </div>

          {/* Source Attribution & Live URL */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
              <span>Source URL (GitHub repo / reference)</span>
              <input
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="min-h-[40px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
            </label>

            <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
              <span>Original Author</span>
              <input
                type="text"
                value={sourceAuthor}
                onChange={(e) => setSourceAuthor(e.target.value)}
                placeholder="github-handle"
                className="min-h-[40px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
              />
            </label>
          </div>

          {tab === 'skills' && (
            <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
              <span>License (SPDX, e.g. MIT, Apache-2.0 — leave blank if unknown)</span>
              <input
                type="text"
                value={license}
                onChange={(e) => setLicense(e.target.value)}
                placeholder="MIT"
                className="min-h-[40px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--fg)]"
              />
            </label>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {tab === 'ideas' ? (
              <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
                <span>Idea Status</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as IdeaStatus)}
                  className="min-h-[40px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
                >
                  <option value="spark">Spark</option>
                  <option value="building">Building</option>
                  <option value="shipped">Shipped</option>
                </select>
              </label>
            ) : (
              <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
                <span>Live Demo URL (optional)</span>
                <input
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://..."
                  className="min-h-[40px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)]"
                />
              </label>
            )}

            <label className="flex items-center gap-2.5 self-end pb-2 text-sm text-[var(--fg)]">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-emerald-500"
              />
              <span>Feature on Landing Page</span>
            </label>
          </div>

          {error && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-400">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-[var(--border)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="tactile min-h-[42px] cursor-pointer rounded-xl border border-[var(--border)] px-4 text-sm text-[var(--fg-muted)] hover:text-[var(--fg)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="tactile inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[var(--fg)] px-5 text-sm font-medium text-[var(--bg)] hover:opacity-90 disabled:opacity-50"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{editingItem ? 'Save Changes' : 'Publish Publicly'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
