import { createServerSupabase } from '@/lib/supabase/server';
import type { Category, CategoryWithCount, LibraryItem, LibraryStats, SortKey, TabKey } from '@/lib/types';

export interface ItemQueryParams {
  tab: TabKey;
  categorySlug?: string;
  tag?: string;
  search?: string;
  sort?: SortKey;
  page?: number;
  pageSize?: number;
}

export interface NormalizedItemQuery {
  tab: TabKey;
  categorySlug: string | undefined;
  tag: string | undefined;
  search: string | undefined;
  sort: SortKey;
  page: number;
  pageSize: number;
}

export function normalizeItemQuery(params: ItemQueryParams): NormalizedItemQuery {
  const validSort: SortKey =
    params.sort === 'most_copied' || params.sort === 'az' || params.sort === 'newest'
      ? params.sort
      : 'newest';

  const page = Number.isFinite(params.page) && (params.page ?? 0) >= 1 ? Math.floor(params.page!) : 1;
  const pageSize =
    Number.isFinite(params.pageSize) && (params.pageSize ?? 0) >= 1
      ? Math.min(Math.floor(params.pageSize!), 60)
      : 24;

  const clean = (v?: string) => {
    const trimmed = v?.trim();
    return trimmed ? trimmed : undefined;
  };

  return {
    tab: params.tab,
    categorySlug: clean(params.categorySlug),
    tag: clean(params.tag),
    search: clean(params.search),
    sort: validSort,
    page,
    pageSize,
  };
}

interface RawItemRow extends LibraryItem {
  categories?: { name: string; slug: string } | null;
}

function mapItemRow(row: RawItemRow): LibraryItem {
  const { categories, ...rest } = row;
  return {
    ...rest,
    tags: Array.isArray(rest.tags) ? rest.tags : [],
    tools: Array.isArray(rest.tools) ? rest.tools : [],
    category_name: categories?.name ?? rest.category_name ?? null,
    category_slug: categories?.slug ?? rest.category_slug ?? null,
  };
}

export async function getLibraryStats(): Promise<LibraryStats> {
  const empty: LibraryStats = {
    totalItems: 0,
    totalCategories: 0,
    countsByTab: { prompts: 0, skills: 0, designs: 0, ideas: 0 },
  };

  const supabase = await createServerSupabase();
  if (!supabase) return empty;

  const [{ data: items }, { count: catCount }] = await Promise.all([
    supabase.from('items').select('tab'),
    supabase.from('categories').select('id', { count: 'exact', head: true }),
  ]);

  const countsByTab: Record<TabKey, number> = { prompts: 0, skills: 0, designs: 0, ideas: 0 };
  for (const row of items ?? []) {
    const tab = row.tab as TabKey;
    if (tab in countsByTab) countsByTab[tab] += 1;
  }

  return {
    totalItems: (items ?? []).length,
    totalCategories: catCount ?? 0,
    countsByTab,
  };
}

export async function getCategoriesByTab(tab: TabKey): Promise<CategoryWithCount[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return [];

  const [{ data: categories }, { data: itemRefs }] = await Promise.all([
    supabase
      .from('categories')
      .select('*')
      .eq('tab', tab)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true }),
    supabase.from('items').select('category_id').eq('tab', tab),
  ]);

  const countMap = new Map<string, number>();
  for (const row of itemRefs ?? []) {
    if (row.category_id) {
      countMap.set(row.category_id, (countMap.get(row.category_id) ?? 0) + 1);
    }
  }

  return ((categories ?? []) as Category[]).map((c) => ({
    ...c,
    item_count: countMap.get(c.id) ?? 0,
  }));
}

export async function getAllCategories(): Promise<Category[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return [];
  const { data } = await supabase
    .from('categories')
    .select('*')
    .order('tab', { ascending: true })
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });
  return (data ?? []) as Category[];
}

export async function getItemsByTab(
  params: ItemQueryParams
): Promise<{ items: LibraryItem[]; total: number; allTags: string[] }> {
  const q = normalizeItemQuery(params);
  const supabase = await createServerSupabase();
  if (!supabase) return { items: [], total: 0, allTags: [] };

  let categoryId: string | undefined;
  if (q.categorySlug) {
    const { data: cat } = await supabase
      .from('categories')
      .select('id')
      .eq('tab', q.tab)
      .eq('slug', q.categorySlug)
      .maybeSingle();
    if (!cat) {
      return { items: [], total: 0, allTags: [] };
    }
    categoryId = cat.id;
  }

  let query = supabase
    .from('items')
    .select('*, categories(name, slug)', { count: 'exact' })
    .eq('tab', q.tab);

  if (categoryId) query = query.eq('category_id', categoryId);
  if (q.tag) query = query.contains('tags', [q.tag]);
  if (q.search) {
    const escaped = q.search.replace(/[%_,]/g, '');
    query = query.or(
      `title.ilike.%${escaped}%,description.ilike.%${escaped}%,content.ilike.%${escaped}%`
    );
  }

  if (q.sort === 'most_copied') {
    query = query.order('copy_count', { ascending: false }).order('created_at', { ascending: false });
  } else if (q.sort === 'az') {
    query = query.order('title', { ascending: true });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  const from = (q.page - 1) * q.pageSize;
  const to = from + q.pageSize - 1;
  query = query.range(from, to);

  const [{ data, count }, { data: tagRows }] = await Promise.all([
    query,
    supabase.from('items').select('tags').eq('tab', q.tab),
  ]);

  const tagSet = new Set<string>();
  for (const row of tagRows ?? []) {
    for (const t of (row.tags as string[]) ?? []) {
      if (t) tagSet.add(t);
    }
  }

  return {
    items: ((data ?? []) as RawItemRow[]).map(mapItemRow),
    total: count ?? 0,
    allTags: Array.from(tagSet).sort((a, b) => a.localeCompare(b)),
  };
}

export async function getAllItemsForAdmin(): Promise<LibraryItem[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return [];
  const { data } = await supabase
    .from('items')
    .select('*, categories(name, slug)')
    .order('created_at', { ascending: false })
    .limit(500);
  return ((data ?? []) as RawItemRow[]).map(mapItemRow);
}

export async function getItemBySlug(slug: string): Promise<LibraryItem | null> {
  const supabase = await createServerSupabase();
  if (!supabase) return null;

  const { data } = await supabase
    .from('items')
    .select('*, categories(name, slug)')
    .eq('slug', slug)
    .maybeSingle();

  return data ? mapItemRow(data as RawItemRow) : null;
}

export async function getFeaturedItems(limit = 6): Promise<LibraryItem[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return [];

  const { data: featured } = await supabase
    .from('items')
    .select('*, categories(name, slug)')
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (featured && featured.length > 0) {
    return (featured as RawItemRow[]).map(mapItemRow);
  }

  const { data: recent } = await supabase
    .from('items')
    .select('*, categories(name, slug)')
    .order('created_at', { ascending: false })
    .limit(limit);

  return ((recent ?? []) as RawItemRow[]).map(mapItemRow);
}

export async function searchItems(queryText: string, limit = 12): Promise<LibraryItem[]> {
  const cleaned = queryText.trim().replace(/[%_,]/g, '');
  if (!cleaned) return [];

  const supabase = await createServerSupabase();
  if (!supabase) return [];

  const { data } = await supabase
    .from('items')
    .select('*, categories(name, slug)')
    .or(`title.ilike.%${cleaned}%,description.ilike.%${cleaned}%,content.ilike.%${cleaned}%`)
    .order('copy_count', { ascending: false })
    .limit(limit);

  return ((data ?? []) as RawItemRow[]).map(mapItemRow);
}
