'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, Loader2, ShieldAlert } from 'lucide-react';
import { COMMON_TOOLS, TABS } from '@/lib/constants';
import type { Category, IdeaStatus, TabKey } from '@/lib/types';

interface SubmitFormProps {
  categories: Category[];
  initialTab: TabKey;
}

export function SubmitForm({ categories, initialTab }: SubmitFormProps) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>(initialTab);
  const [categoryId, setCategoryId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [selectedTools, setSelectedTools] = useState<string[]>(['Claude', 'Cursor']);
  const [tagsText, setTagsText] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [sourceAuthor, setSourceAuthor] = useState('');
  const [license, setLicense] = useState('');
  const [previewImageUrl, setPreviewImageUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [status, setStatus] = useState<IdeaStatus>('spark');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tabCategories = categories.filter((c) => c.tab === tab);

  const toggleTool = (tool: string) => {
    setSelectedTools((prev) =>
      prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tab,
          category_id: categoryId || null,
          title,
          description,
          content,
          tools: selectedTools,
          tags: tagsText
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
          source_url: sourceUrl || null,
          source_author: sourceAuthor || null,
          license: license || null,
          preview_image_url: previewImageUrl || null,
          live_url: liveUrl || null,
          status: tab === 'ideas' ? status : null,
          website: websiteHoneypot,
        }),
      });

      const data = (await res.json()) as { ok?: boolean; href?: string; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? 'Could not submit entry. Please check the fields and try again.');
        setSubmitting(false);
        return;
      }

      router.push(data.href ?? `/${tab}`);
      router.refresh();
    } catch {
      setError('Network error while submitting. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{ boxShadow: 'var(--shadow-card)' }}
      className="space-y-6 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 sm:p-8"
    >
      {/* Hidden honeypot field */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={websiteHoneypot}
        onChange={(e) => setWebsiteHoneypot(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      {/* Section Tab Picker */}
      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold text-[var(--fg)]">What are you adding?</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TABS.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => {
                  setTab(t.key);
                  setCategoryId('');
                }}
                className={`tactile min-h-[44px] cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]'
                }`}
              >
                {t.shortLabel}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Category & Title */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
          <span>Category</span>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="min-h-[44px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="">Uncategorized</option>
            {tabCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
          <span>Title *</span>
          <input
            required
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              tab === 'skills'
                ? 'e.g., Remotion Official Skills'
                : tab === 'prompts'
                  ? 'e.g., Editorial Landing Page Prompt'
                  : 'Clear, descriptive title'
            }
            className="min-h-[44px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
          />
        </label>
      </div>

      {/* Short description */}
      <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
        <span>Short Description *</span>
        <input
          required
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="1–2 sentence summary shown on the card"
          className="min-h-[44px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
        />
      </label>

      {/* Main Content */}
      <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
        <span>
          {tab === 'skills'
            ? 'SKILL.md / Skill Instructions or Overview *'
            : tab === 'prompts'
              ? 'Full Prompt * (wrap customizable parts in [brackets])'
              : tab === 'designs'
                ? 'Design Prompt / CSS Recipe / Notes *'
                : 'Idea Notes & Architecture *'}
        </span>
        <textarea
          required
          rows={8}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={
            tab === 'prompts'
              ? 'Write a [framework] component that...'
              : 'Paste the full markdown, install command, or notes here...'
          }
          className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] p-3.5 font-mono text-xs leading-relaxed text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
        />
      </label>

      {/* AI Tools selector */}
      <fieldset className="space-y-2">
        <legend className="text-xs font-medium text-[var(--fg-muted)]">Works best with</legend>
        <div className="flex flex-wrap gap-2">
          {COMMON_TOOLS.map((tool) => {
            const active = selectedTools.includes(tool);
            return (
              <button
                key={tool}
                type="button"
                onClick={() => toggleTool(tool)}
                className={`tactile inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1 font-mono text-xs ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]'
                }`}
              >
                {active && <Check className="h-3 w-3" aria-hidden="true" />}
                <span>{tool}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Source / Author / Tags */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
          <span>Source / GitHub Repo URL</span>
          <input
            type="url"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="https://github.com/owner/repo"
            className="min-h-[44px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
          />
        </label>

        <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
          <span>Author Handle / Credit</span>
          <input
            type="text"
            value={sourceAuthor}
            onChange={(e) => setSourceAuthor(e.target.value)}
            placeholder="e.g., remotion-dev"
            className="min-h-[44px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
          <span>Tags (comma-separated)</span>
          <input
            type="text"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="video, animation, tailwind"
            className="min-h-[44px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
          />
        </label>

        {tab === 'skills' ? (
          <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
            <span>License (e.g., MIT, Apache-2.0)</span>
            <input
              type="text"
              value={license}
              onChange={(e) => setLicense(e.target.value)}
              placeholder="MIT (leave blank if unknown)"
              className="min-h-[44px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
            />
          </label>
        ) : tab === 'ideas' ? (
          <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
            <span>Status</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as IdeaStatus)}
              className="min-h-[44px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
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
              className="min-h-[44px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
            />
          </label>
        )}
      </div>

      {tab === 'designs' && (
        <label className="block space-y-1.5 text-xs font-medium text-[var(--fg-muted)]">
          <span>Preview Image URL (optional)</span>
          <input
            type="url"
            value={previewImageUrl}
            onChange={(e) => setPreviewImageUrl(e.target.value)}
            placeholder="https://.../preview.webp"
            className="min-h-[44px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
          />
        </label>
      )}

      {error && (
        <div className="flex items-start gap-2.5 rounded-lg border border-red-600/25 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-400">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center justify-end border-t border-[var(--border)] pt-5">
        <button
          type="submit"
          disabled={submitting}
          className="tactile inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent)] px-6 py-2.5 text-sm font-medium text-[var(--accent-fg)] hover:opacity-95 disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Publishing...</span>
            </>
          ) : (
            <>
              <span>Publish to Open Library</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
