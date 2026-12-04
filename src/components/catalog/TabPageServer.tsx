import { getCategoriesByTab, getItemsByTab } from '@/lib/queries';
import { CatalogShell } from '@/components/catalog/CatalogShell';
import type { SortKey, TabKey } from '@/lib/types';

export interface TabPageSearchParams {
  category?: string;
  tag?: string;
  tool?: string;
  q?: string;
  sort?: string;
  page?: string;
}

export async function TabPageServer({
  tab,
  searchParams,
}: {
  tab: TabKey;
  searchParams: Promise<TabPageSearchParams>;
}) {
  const sp = await searchParams;
  const sort: SortKey =
    sp.sort === 'most_copied' || sp.sort === 'az' ? sp.sort : 'newest';
  const page = Math.max(1, Number.parseInt(sp.page ?? '1', 10) || 1);
  const pageSize = 24;

  const [categories, { items, total, tabTotal, allTags, allTools }] = await Promise.all([
    getCategoriesByTab(tab),
    getItemsByTab({
      tab,
      categorySlug: sp.category,
      tag: sp.tag,
      tool: sp.tool,
      search: sp.q,
      sort,
      page,
      pageSize,
    }),
  ]);

  return (
    <CatalogShell
      tab={tab}
      categories={categories}
      items={items}
      total={total}
      tabTotal={tabTotal}
      allTags={allTags}
      allTools={allTools}
      activeCategory={sp.category}
      activeTag={sp.tag}
      activeTool={sp.tool}
      activeSearch={sp.q}
      activeSort={sort}
      page={page}
      pageSize={pageSize}
    />
  );
}
