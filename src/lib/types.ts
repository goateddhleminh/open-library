export type TabKey = 'prompts' | 'skills' | 'designs' | 'ideas';

export type IdeaStatus = 'spark' | 'building' | 'shipped';

export type SortKey = 'newest' | 'most_copied' | 'az';

export interface Category {
  id: string;
  tab: TabKey;
  name: string;
  slug: string;
  icon: string | null;
  sort_order: number;
  created_at: string;
}

export interface CategoryWithCount extends Category {
  item_count: number;
}

export interface LibraryItem {
  id: string;
  slug: string;
  tab: TabKey;
  category_id: string | null;
  category_name?: string | null;
  category_slug?: string | null;
  title: string;
  description: string;
  content: string;
  tags: string[];
  tools: string[];
  source_url: string | null;
  source_author: string | null;
  license: string | null;
  preview_image_url: string | null;
  live_url: string | null;
  status: IdeaStatus | null;
  copy_count: number;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface ItemInput {
  id?: string;
  slug?: string;
  tab: TabKey;
  category_id: string | null;
  title: string;
  description: string;
  content: string;
  tags: string[];
  tools: string[];
  source_url?: string | null;
  source_author?: string | null;
  license?: string | null;
  preview_image_url?: string | null;
  live_url?: string | null;
  status?: IdeaStatus | null;
  is_featured?: boolean;
}

export interface LibraryStats {
  totalItems: number;
  totalCategories: number;
  countsByTab: Record<TabKey, number>;
}
