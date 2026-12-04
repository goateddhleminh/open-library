import matter from 'gray-matter';
import { isTabKey } from '@/lib/constants';
import { sanitizeHttpUrl } from '@/lib/sanitize';
import { dedupeSlug, slugify } from '@/lib/slug';
import type { IdeaStatus, ItemInput, TabKey } from '@/lib/types';

const SAFE_MATTER_OPTIONS = {
  engines: {
    js: () => ({}),
    javascript: () => ({}),
  },
};

export interface MarkdownFileEntry {
  name: string;
  content: string;
}

function stripFrontmatterBlock(raw: string): string {
  return raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
}

function extractHeadingTitle(body: string): string | null {
  const match = body.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : null;
}

function extractFirstParagraph(body: string): string {
  const lines = body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#') && !l.startsWith('```') && !l.startsWith('---'));
  return (lines[0] ?? 'Imported markdown resource.').slice(0, 180);
}

function normalizeStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((v) => String(v).trim())
      .filter(Boolean)
      .slice(0, 12);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12);
  }
  return [];
}

function filenameToTitle(filename: string): string {
  return filename
    .replace(/\.(md|markdown|txt)$/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim() || 'Untitled';
}

export function parseMarkdownFiles(
  files: MarkdownFileEntry[],
  defaults: { tab: TabKey; category_id: string | null },
  existingSlugs: Set<string> = new Set()
): ItemInput[] {
  const usedSlugs = new Set(existingSlugs);
  const items: ItemInput[] = [];

  for (const file of files) {
    let data: Record<string, unknown> = {};
    let body = file.content;

    try {
      const parsed = matter(file.content, SAFE_MATTER_OPTIONS);
      data = (parsed.data ?? {}) as Record<string, unknown>;
      body = parsed.content;
    } catch {
      body = stripFrontmatterBlock(file.content);
    }

    const rawTitle =
      (typeof data.title === 'string' && data.title.trim()) ||
      (typeof data.name === 'string' && data.name.trim()) ||
      extractHeadingTitle(body) ||
      filenameToTitle(file.name);

    const description =
      (typeof data.description === 'string' && data.description.trim()) ||
      extractFirstParagraph(body);

    const tab: TabKey =
      typeof data.tab === 'string' && isTabKey(data.tab) ? data.tab : defaults.tab;

    const slug = dedupeSlug(
      typeof data.slug === 'string' && data.slug.trim() ? data.slug : rawTitle,
      usedSlugs
    );
    usedSlugs.add(slug);

    items.push({
      slug,
      tab,
      category_id: defaults.category_id,
      title: rawTitle,
      description,
      content: file.content.trim(),
      tags: normalizeStringArray(data.tags),
      tools: normalizeStringArray(data.tools),
      source_url: sanitizeHttpUrl(data.source_url),
      source_author:
        typeof data.source_author === 'string'
          ? data.source_author.trim() || null
          : typeof data.author === 'string'
            ? data.author.trim() || null
            : null,
      license: typeof data.license === 'string' ? data.license.trim() || null : null,
      preview_image_url: sanitizeHttpUrl(data.preview_image_url),
      live_url: sanitizeHttpUrl(data.live_url),
      status:
        data.status === 'spark' || data.status === 'building' || data.status === 'shipped'
          ? (data.status as IdeaStatus)
          : null,
      is_featured: Boolean(data.is_featured),
    });
  }

  return items;
}

export function parseJsonBackup(raw: string): { items: ItemInput[]; errors: string[] } {
  const errors: string[] = [];
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    return { items: [], errors: ['Invalid JSON file.'] };
  }

  const list = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { items?: unknown }).items)
      ? (parsed as { items: unknown[] }).items
      : null;

  if (!list) {
    return { items: [], errors: ['JSON must be an array of items or an object with an "items" array.'] };
  }

  const items: ItemInput[] = [];
  const seenSlugs = new Set<string>();

  list.forEach((entry, idx) => {
    if (!entry || typeof entry !== 'object') {
      errors.push(`Row ${idx + 1}: expected an object.`);
      return;
    }
    const row = entry as Record<string, unknown>;
    const title = typeof row.title === 'string' ? row.title.trim() : '';
    const content = typeof row.content === 'string' ? row.content.trim() : '';
    const tabRaw = typeof row.tab === 'string' ? row.tab.trim() : '';

    if (!title) {
      errors.push(`Row ${idx + 1}: missing required "title".`);
      return;
    }
    if (!content) {
      errors.push(`Row ${idx + 1} (${title}): missing required "content".`);
      return;
    }
    if (!isTabKey(tabRaw)) {
      errors.push(`Row ${idx + 1} (${title}): invalid "tab" ("${tabRaw}").`);
      return;
    }

    const baseSlug = typeof row.slug === 'string' && row.slug.trim() ? slugify(row.slug) : slugify(title);
    const slug = dedupeSlug(baseSlug, seenSlugs);
    seenSlugs.add(slug);

    items.push({
      slug,
      tab: tabRaw,
      category_id: typeof row.category_id === 'string' && row.category_id.trim() ? row.category_id.trim() : null,
      title,
      description:
        typeof row.description === 'string' && row.description.trim()
          ? row.description.trim()
          : extractFirstParagraph(content),
      content,
      tags: normalizeStringArray(row.tags),
      tools: normalizeStringArray(row.tools),
      source_url: sanitizeHttpUrl(row.source_url),
      source_author: typeof row.source_author === 'string' ? row.source_author.trim() || null : null,
      license: typeof row.license === 'string' ? row.license.trim() || null : null,
      preview_image_url: sanitizeHttpUrl(row.preview_image_url),
      live_url: sanitizeHttpUrl(row.live_url),
      status:
        row.status === 'spark' || row.status === 'building' || row.status === 'shipped'
          ? (row.status as IdeaStatus)
          : null,
      is_featured: Boolean(row.is_featured),
    });
  });

  return { items, errors };
}
