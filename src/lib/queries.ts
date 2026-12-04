import { unstable_cache } from 'next/cache';
import { createPublicSupabase } from '@/lib/supabase/server';
import type { Category, CategoryWithCount, LibraryItem, LibraryStats, SortKey, TabKey } from '@/lib/types';

export const LIBRARY_CACHE_TAG = 'library';
const CACHE_REVALIDATE_SECONDS = 300;

export interface ItemQueryParams {
  tab: TabKey;
  categorySlug?: string;
  tag?: string;
  tool?: string;
  search?: string;
  sort?: SortKey;
  page?: number;
  pageSize?: number;
}

export interface NormalizedItemQuery {
  tab: TabKey;
  categorySlug: string | undefined;
  tag: string | undefined;
  tool: string | undefined;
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
    tool: clean(params.tool),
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
    license: rest.license ?? null,
    category_name: categories?.name ?? rest.category_name ?? null,
    category_slug: categories?.slug ?? rest.category_slug ?? null,
  };
}

export const getLibraryStats = unstable_cache(
  async (): Promise<LibraryStats> => {
    const empty: LibraryStats = {
      totalItems: 0,
      totalCategories: 0,
      countsByTab: { prompts: 0, skills: 0, designs: 0, ideas: 0 },
    };

    const supabase = createPublicSupabase();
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
  },
  ['open-library-stats'],
  { revalidate: CACHE_REVALIDATE_SECONDS, tags: [LIBRARY_CACHE_TAG] }
);

export const getHeroSpotlightItem = unstable_cache(
  async (): Promise<LibraryItem | null> => {
    const supabase = createPublicSupabase();
    if (!supabase) return null;

    // Prefer the most copied (then newest) prompt; fall back to any entry if prompts is empty.
    const { data: topPrompt } = await supabase
      .from('items')
      .select('*, categories(name, slug)')
      .eq('tab', 'prompts')
      .order('copy_count', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (topPrompt) {
      return mapItemRow(topPrompt as RawItemRow);
    }

    const { data: anyTop } = await supabase
      .from('items')
      .select('*, categories(name, slug)')
      .order('copy_count', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    return anyTop ? mapItemRow(anyTop as RawItemRow) : null;
  },
  ['open-library-hero-spotlight'],
  { revalidate: CACHE_REVALIDATE_SECONDS, tags: [LIBRARY_CACHE_TAG] }
);

export const getCategoriesByTab = unstable_cache(
  async (tab: TabKey): Promise<CategoryWithCount[]> => {
    const supabase = createPublicSupabase();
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
  },
  ['open-library-categories-by-tab'],
  { revalidate: CACHE_REVALIDATE_SECONDS, tags: [LIBRARY_CACHE_TAG] }
);

export async function getAllCategories(): Promise<Category[]> {
  const supabase = createPublicSupabase();
  if (!supabase) return [];
  const { data } = await supabase
    .from('categories')
    .select('*')
    .order('tab', { ascending: true })
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });
  return (data ?? []) as Category[];
}

const getItemsByTabCached = unstable_cache(
  async (
    tab: TabKey,
    categorySlug: string | undefined,
    tag: string | undefined,
    tool: string | undefined,
    search: string | undefined,
    sort: SortKey,
    page: number,
    pageSize: number
  ): Promise<{
    items: LibraryItem[];
    total: number;
    tabTotal: number;
    allTags: string[];
    allTools: string[];
  }> => {
    const supabase = createPublicSupabase();
    if (!supabase) return { items: [], total: 0, tabTotal: 0, allTags: [], allTools: [] };

    let categoryId: string | undefined;
    if (categorySlug) {
      const { data: cat } = await supabase
        .from('categories')
        .select('id')
        .eq('tab', tab)
        .eq('slug', categorySlug)
        .maybeSingle();
      if (!cat) {
        const { count: fullTabCount } = await supabase
          .from('items')
          .select('id', { count: 'exact', head: true })
          .eq('tab', tab);
        return { items: [], total: 0, tabTotal: fullTabCount ?? 0, allTags: [], allTools: [] };
      }
      categoryId = cat.id;
    }

    let query = supabase
      .from('items')
      .select('*, categories(name, slug)', { count: 'exact' })
      .eq('tab', tab);

    if (categoryId) query = query.eq('category_id', categoryId);
    if (tag) query = query.contains('tags', [tag]);
    if (tool) query = query.contains('tools', [tool]);
    if (search) {
      const escaped = search.replace(/[%_,()]/g, '');
      query = query.or(
        `title.ilike.%${escaped}%,description.ilike.%${escaped}%,content.ilike.%${escaped}%`
      );
    }

    if (sort === 'most_copied') {
      query = query.order('copy_count', { ascending: false }).order('created_at', { ascending: false });
    } else if (sort === 'az') {
      query = query.order('title', { ascending: true });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    query = query.range(from, to);

    const [{ data, count }, { data: facetRows }] = await Promise.all([
      query,
      supabase.from('items').select('tags, tools').eq('tab', tab),
    ]);

    const tagSet = new Set<string>();
    const toolSet = new Set<string>();
    for (const row of facetRows ?? []) {
      for (const t of (row.tags as string[]) ?? []) {
        if (t) tagSet.add(t);
      }
      for (const tl of (row.tools as string[]) ?? []) {
        if (tl) toolSet.add(tl);
      }
    }

    return {
      items: ((data ?? []) as RawItemRow[]).map(mapItemRow),
      total: count ?? 0,
      tabTotal: (facetRows ?? []).length,
      allTags: Array.from(tagSet).sort((a, b) => a.localeCompare(b)),
      allTools: Array.from(toolSet).sort((a, b) => a.localeCompare(b)),
    };
  },
  ['open-library-items-by-tab-v3'],
  { revalidate: CACHE_REVALIDATE_SECONDS, tags: [LIBRARY_CACHE_TAG] }
);

export async function getItemsByTab(
  params: ItemQueryParams
): Promise<{
  items: LibraryItem[];
  total: number;
  tabTotal: number;
  allTags: string[];
  allTools: string[];
}> {
  const q = normalizeItemQuery(params);
  return getItemsByTabCached(
    q.tab,
    q.categorySlug,
    q.tag,
    q.tool,
    q.search,
    q.sort,
    q.page,
    q.pageSize
  );
}

export async function getAllItemsForAdmin(): Promise<LibraryItem[]> {
  const supabase = createPublicSupabase();
  if (!supabase) return [];
  const { data } = await supabase
    .from('items')
    .select('*, categories(name, slug)')
    .order('created_at', { ascending: false })
    .limit(500);
  return ((data ?? []) as RawItemRow[]).map(mapItemRow);
}

export const getItemBySlug = unstable_cache(
  async (slug: string): Promise<LibraryItem | null> => {
    const supabase = createPublicSupabase();
    if (!supabase) return null;

    const { data } = await supabase
      .from('items')
      .select('*, categories(name, slug)')
      .eq('slug', slug)
      .maybeSingle();

    return data ? mapItemRow(data as RawItemRow) : null;
  },
  ['open-library-item-by-slug'],
  { revalidate: CACHE_REVALIDATE_SECONDS, tags: [LIBRARY_CACHE_TAG] }
);

export const getItemByTabAndSlug = unstable_cache(
  async (tab: TabKey, slug: string): Promise<LibraryItem | null> => {
    const supabase = createPublicSupabase();
    if (!supabase) return null;

    const { data } = await supabase
      .from('items')
      .select('*, categories(name, slug)')
      .eq('tab', tab)
      .eq('slug', slug)
      .maybeSingle();

    return data ? mapItemRow(data as RawItemRow) : null;
  },
  ['open-library-item-by-tab-slug'],
  { revalidate: CACHE_REVALIDATE_SECONDS, tags: [LIBRARY_CACHE_TAG] }
);

export const getRelatedItems = unstable_cache(
  async (tab: TabKey, excludeId: string, categoryId: string | null, limit = 3): Promise<LibraryItem[]> => {
    const supabase = createPublicSupabase();
    if (!supabase) return [];

    let query = supabase
      .from('items')
      .select('*, categories(name, slug)')
      .eq('tab', tab)
      .neq('id', excludeId)
      .order('copy_count', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(limit);

    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }

    const { data } = await query;
    const rows = ((data ?? []) as RawItemRow[]).map(mapItemRow);
    if (rows.length >= limit || !categoryId) {
      return rows;
    }

    const { data: fallback } = await supabase
      .from('items')
      .select('*, categories(name, slug)')
      .eq('tab', tab)
      .neq('id', excludeId)
      .order('created_at', { ascending: false })
      .limit(limit);

    const seen = new Set(rows.map((r) => r.id));
    for (const r of ((fallback ?? []) as RawItemRow[]).map(mapItemRow)) {
      if (!seen.has(r.id) && rows.length < limit) {
        rows.push(r);
        seen.add(r.id);
      }
    }
    return rows;
  },
  ['open-library-related-items'],
  { revalidate: CACHE_REVALIDATE_SECONDS, tags: [LIBRARY_CACHE_TAG] }
);

export const getFeaturedItems = unstable_cache(
  async (limit = 6): Promise<LibraryItem[]> => {
    const supabase = createPublicSupabase();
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
  },
  ['open-library-featured-items'],
  { revalidate: CACHE_REVALIDATE_SECONDS, tags: [LIBRARY_CACHE_TAG] }
);

export interface SearchIndexItem {
  id: string;
  slug: string;
  tab: TabKey;
  title: string;
  description: string;
  content: string;
  tags: string[];
  tools: string[];
  category_name: string | null;
}

export const getAllSearchIndexItems = unstable_cache(
  async (): Promise<SearchIndexItem[]> => {
    const supabase = createPublicSupabase();
    if (!supabase) return [];

    const { data } = await supabase
      .from('items')
      .select('id, slug, tab, title, description, content, tags, tools, categories(name)')
      .order('copy_count', { ascending: false })
      .limit(500);

    const rows = (data ?? []) as unknown as Array<
      Omit<SearchIndexItem, 'category_name'> & {
        categories?: { name: string } | Array<{ name: string }> | null;
      }
    >;

    return rows.map(({ categories, ...row }) => {
      const catName = Array.isArray(categories)
        ? (categories[0]?.name ?? null)
        : (categories?.name ?? null);
      return {
        ...row,
        tags: Array.isArray(row.tags) ? row.tags : [],
        tools: Array.isArray(row.tools) ? row.tools : [],
        content: (row.content ?? '').slice(0, 600),
        category_name: catName,
      };
    });
  },
  ['open-library-search-index'],
  { revalidate: CACHE_REVALIDATE_SECONDS, tags: [LIBRARY_CACHE_TAG] }
);

export const getAllSitemapItems = unstable_cache(
  async (): Promise<Array<{ tab: TabKey; slug: string; updated_at: string }>> => {
    const supabase = createPublicSupabase();
    if (!supabase) return [];

    const { data } = await supabase
      .from('items')
      .select('tab, slug, updated_at')
      .order('updated_at', { ascending: false })
      .limit(1000);

    return (data ?? []) as Array<{ tab: TabKey; slug: string; updated_at: string }>;
  },
  ['open-library-sitemap-items'],
  { revalidate: CACHE_REVALIDATE_SECONDS, tags: [LIBRARY_CACHE_TAG] }
);

export async function searchItems(queryText: string, limit = 12): Promise<LibraryItem[]> {
  const cleaned = queryText.trim().replace(/[%_,()]/g, '');
  if (!cleaned) return [];

  const supabase = createPublicSupabase();
  if (!supabase) return [];

  const { data } = await supabase
    .from('items')
    .select('*, categories(name, slug)')
    .or(`title.ilike.%${cleaned}%,description.ilike.%${cleaned}%,content.ilike.%${cleaned}%`)
    .order('copy_count', { ascending: false })
    .limit(limit);

  return ((data ?? []) as RawItemRow[]).map(mapItemRow);
}
