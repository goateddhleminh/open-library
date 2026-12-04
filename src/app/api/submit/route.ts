import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { getItemHref, isTabKey } from '@/lib/constants';
import { LIBRARY_CACHE_TAG } from '@/lib/queries';
import { filterValidCategoryId, sanitizeHttpUrl } from '@/lib/sanitize';
import { dedupeSlug, slugify } from '@/lib/slug';
import { createAdminSupabase } from '@/lib/supabase/server';
import type { IdeaStatus } from '@/lib/types';

// Simple per-IP in-memory rate limiter (max 10 submissions per 10 minutes per instance)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 10;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: 'Too many submissions in a short time. Please wait a few minutes.' },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  // Honeypot anti-spam check
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true, href: '/' });
  }

  const tabRaw = typeof body.tab === 'string' ? body.tab.trim() : '';
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const content = typeof body.content === 'string' ? body.content.trim() : '';

  if (!isTabKey(tabRaw)) {
    return NextResponse.json({ error: 'Please select a valid section tab.' }, { status: 400 });
  }
  if (title.length < 2 || title.length > 140) {
    return NextResponse.json({ error: 'Title must be between 2 and 140 characters.' }, { status: 400 });
  }
  if (content.length < 10 || content.length > 50_000) {
    return NextResponse.json(
      { error: 'Content must be between 10 and 50,000 characters.' },
      { status: 400 }
    );
  }

  const supabase = createAdminSupabase();
  if (!supabase) {
    return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
  }

  const [{ data: existingSlugs }, { data: existingCats }] = await Promise.all([
    supabase.from('items').select('slug'),
    supabase.from('categories').select('id').eq('tab', tabRaw),
  ]);

  const usedSlugs = new Set((existingSlugs ?? []).map((r) => r.slug as string));
  const validCatIds = new Set((existingCats ?? []).map((c) => c.id as string));
  const slug = dedupeSlug(slugify(title), usedSlugs);

  const tags = Array.isArray(body.tags)
    ? body.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 10)
    : [];
  const tools = Array.isArray(body.tools)
    ? body.tools.map((t) => String(t).trim()).filter(Boolean).slice(0, 10)
    : [];

  const statusVal: IdeaStatus | null =
    tabRaw === 'ideas'
      ? body.status === 'building' || body.status === 'shipped'
        ? body.status
        : 'spark'
      : null;

  const { error } = await supabase.from('items').insert({
    slug,
    tab: tabRaw,
    category_id: filterValidCategoryId(
      typeof body.category_id === 'string' ? body.category_id : null,
      validCatIds
    ),
    title,
    description: description || content.slice(0, 140),
    content,
    tags,
    tools,
    source_url: sanitizeHttpUrl(body.source_url),
    source_author:
      typeof body.source_author === 'string' ? body.source_author.trim().slice(0, 80) || null : null,
    license: typeof body.license === 'string' ? body.license.trim().slice(0, 60) || null : null,
    preview_image_url: sanitizeHttpUrl(body.preview_image_url),
    live_url: sanitizeHttpUrl(body.live_url),
    status: statusVal,
    is_featured: false,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidateTag(LIBRARY_CACHE_TAG);
  revalidatePath('/');
  revalidatePath(`/${tabRaw}`);
  revalidatePath(getItemHref(tabRaw, slug));

  return NextResponse.json({ ok: true, slug, href: getItemHref(tabRaw, slug) }, { status: 201 });
}
