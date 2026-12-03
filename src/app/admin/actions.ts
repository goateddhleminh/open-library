'use server';

import { revalidatePath } from 'next/cache';
import { requireOwnerSession } from '@/lib/auth';
import { createServerSupabase } from '@/lib/supabase/server';
import { isTabKey } from '@/lib/constants';
import { dedupeSlug, slugify } from '@/lib/slug';
import type { ItemInput, TabKey } from '@/lib/types';

function revalidateLibraryPaths() {
  revalidatePath('/');
  revalidatePath('/prompts');
  revalidatePath('/skills');
  revalidatePath('/designs');
  revalidatePath('/ideas');
  revalidatePath('/admin');
}

export async function upsertItemAction(input: ItemInput) {
  const auth = await requireOwnerSession();
  if (!auth.ok) return { ok: false, error: auth.error };

  const supabase = await createServerSupabase();
  if (!supabase) return { ok: false, error: 'Supabase is not configured.' };

  const title = input.title.trim();
  const content = input.content.trim();
  if (!title || !content) {
    return { ok: false, error: 'Title and content are required.' };
  }
  if (!isTabKey(input.tab)) {
    return { ok: false, error: 'Invalid tab.' };
  }

  let slug = slugify(input.slug?.trim() || title);
  if (!input.id) {
    const { data: existing } = await supabase.from('items').select('slug');
    const used = new Set((existing ?? []).map((r) => r.slug as string));
    slug = dedupeSlug(slug, used);
  }

  const payload = {
    slug,
    tab: input.tab,
    category_id: input.category_id || null,
    title,
    description: input.description.trim() || content.slice(0, 140),
    content,
    tags: input.tags.map((t) => t.trim()).filter(Boolean),
    tools: input.tools.map((t) => t.trim()).filter(Boolean),
    source_url: input.source_url?.trim() || null,
    source_author: input.source_author?.trim() || null,
    preview_image_url: input.preview_image_url?.trim() || null,
    live_url: input.live_url?.trim() || null,
    status: input.tab === 'ideas' ? input.status ?? 'spark' : null,
    is_featured: Boolean(input.is_featured),
  };

  const query = input.id
    ? supabase.from('items').update(payload).eq('id', input.id)
    : supabase.from('items').insert(payload);

  const { error } = await query;
  if (error) return { ok: false, error: error.message };

  revalidateLibraryPaths();
  revalidatePath(`/item/${slug}`);
  return { ok: true, slug };
}

export async function deleteItemAction(id: string) {
  const auth = await requireOwnerSession();
  if (!auth.ok) return { ok: false, error: auth.error };

  const supabase = await createServerSupabase();
  if (!supabase) return { ok: false, error: 'Supabase is not configured.' };

  const { error } = await supabase.from('items').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };

  revalidateLibraryPaths();
  return { ok: true };
}

export async function bulkUpsertItemsAction(items: ItemInput[]) {
  const auth = await requireOwnerSession();
  if (!auth.ok) return { ok: false, error: auth.error, count: 0 };

  const supabase = await createServerSupabase();
  if (!supabase) return { ok: false, error: 'Supabase is not configured.', count: 0 };

  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, error: 'No items to import.', count: 0 };
  }

  const rows = items
    .filter((it) => it.title.trim() && it.content.trim() && isTabKey(it.tab))
    .map((it) => ({
      slug: slugify(it.slug?.trim() || it.title),
      tab: it.tab,
      category_id: it.category_id || null,
      title: it.title.trim(),
      description: it.description.trim() || it.content.trim().slice(0, 140),
      content: it.content.trim(),
      tags: (it.tags ?? []).map((t) => t.trim()).filter(Boolean),
      tools: (it.tools ?? []).map((t) => t.trim()).filter(Boolean),
      source_url: it.source_url?.trim() || null,
      source_author: it.source_author?.trim() || null,
      preview_image_url: it.preview_image_url?.trim() || null,
      live_url: it.live_url?.trim() || null,
      status: it.tab === 'ideas' ? it.status ?? 'spark' : null,
      is_featured: Boolean(it.is_featured),
    }));

  const { error } = await supabase.from('items').upsert(rows, { onConflict: 'slug' });
  if (error) return { ok: false, error: error.message, count: 0 };

  revalidateLibraryPaths();
  return { ok: true, count: rows.length };
}

export async function upsertCategoryAction(input: {
  id?: string;
  tab: TabKey;
  name: string;
  sort_order?: number;
}) {
  const auth = await requireOwnerSession();
  if (!auth.ok) return { ok: false, error: auth.error };

  const supabase = await createServerSupabase();
  if (!supabase) return { ok: false, error: 'Supabase is not configured.' };

  const name = input.name.trim();
  if (!name || !isTabKey(input.tab)) {
    return { ok: false, error: 'Category name and valid tab are required.' };
  }

  const payload = {
    tab: input.tab,
    name,
    slug: slugify(name),
    sort_order: Number.isFinite(input.sort_order) ? input.sort_order! : 0,
  };

  const query = input.id
    ? supabase.from('categories').update(payload).eq('id', input.id)
    : supabase.from('categories').insert(payload);

  const { error } = await query;
  if (error) return { ok: false, error: error.message };

  revalidateLibraryPaths();
  return { ok: true };
}

export async function deleteCategoryAction(id: string) {
  const auth = await requireOwnerSession();
  if (!auth.ok) return { ok: false, error: auth.error };

  const supabase = await createServerSupabase();
  if (!supabase) return { ok: false, error: 'Supabase is not configured.' };

  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };

  revalidateLibraryPaths();
  return { ok: true };
}

export async function signOutAdminAction() {
  const supabase = await createServerSupabase();
  if (supabase) {
    await supabase.auth.signOut();
  }
  revalidatePath('/admin');
}
