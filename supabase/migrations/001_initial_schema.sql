-- Open Library — Initial Supabase Schema (Public Read, Owner-Only Write)
-- Before running, replace 'your-owner-email@example.com' with your GitHub account email
-- or update the is_open_library_owner() function after running.

create extension if not exists pgcrypto;

-- Owner check helper used by all RLS policies
create or replace function public.is_open_library_owner()
returns boolean
language sql
stable
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = lower(coalesce(current_setting('app.owner_email', true), 'your-owner-email@example.com'));
$$;

-- Categories table (per-tab themed sub-categories)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  tab text not null check (tab in ('prompts', 'skills', 'designs', 'ideas')),
  name text not null,
  slug text not null,
  icon text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (tab, slug)
);

-- Items table (every saved item is immediately public)
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  tab text not null check (tab in ('prompts', 'skills', 'designs', 'ideas')),
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  description text not null,
  content text not null,
  tags text[] not null default '{}',
  tools text[] not null default '{}',
  source_url text,
  source_author text,
  license text,
  preview_image_url text,
  live_url text,
  status text check (status is null or status in ('spark', 'building', 'shipped')),
  copy_count integer not null default 0,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for fast tab/category filtering, tag filtering, and sorting
create index if not exists idx_categories_tab_order on public.categories (tab, sort_order, name);
create index if not exists idx_items_tab_category_created on public.items (tab, category_id, created_at desc);
create index if not exists idx_items_tab_copies on public.items (tab, copy_count desc);
create index if not exists idx_items_featured on public.items (is_featured, created_at desc) where is_featured = true;
create index if not exists idx_items_tags_gin on public.items using gin (tags);

-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_items_updated_at on public.items;
create trigger trg_items_updated_at
  before update on public.items
  for each row execute function public.set_updated_at();

-- Enable RLS
alter table public.categories enable row level security;
alter table public.items enable row level security;

-- Public read-only policies
create policy "Public read categories"
  on public.categories for select
  using (true);

create policy "Public read items"
  on public.items for select
  using (true);

-- Owner-only write policies
create policy "Owner insert categories"
  on public.categories for insert
  with check (public.is_open_library_owner());

create policy "Owner update categories"
  on public.categories for update
  using (public.is_open_library_owner())
  with check (public.is_open_library_owner());

create policy "Owner delete categories"
  on public.categories for delete
  using (public.is_open_library_owner());

create policy "Owner insert items"
  on public.items for insert
  with check (public.is_open_library_owner());

create policy "Owner update items"
  on public.items for update
  using (public.is_open_library_owner())
  with check (public.is_open_library_owner());

create policy "Owner delete items"
  on public.items for delete
  using (public.is_open_library_owner());

-- Safe copy counter increment RPC (no direct UPDATE permission needed for anon)
create or replace function public.increment_copy_count(target_item_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_count integer;
begin
  update public.items
     set copy_count = copy_count + 1
   where id = target_item_id
  returning copy_count into new_count;
  return coalesce(new_count, 0);
end;
$$;

grant execute on function public.increment_copy_count(uuid) to anon, authenticated;

-- Storage bucket for WebP-compressed design screenshots
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'design-previews',
  'design-previews',
  true,
  2097152,
  array['image/webp', 'image/png', 'image/jpeg']
)
on conflict (id) do nothing;

create policy "Public read design previews"
  on storage.objects for select
  using (bucket_id = 'design-previews');

create policy "Owner upload design previews"
  on storage.objects for insert
  with check (bucket_id = 'design-previews' and public.is_open_library_owner());

create policy "Owner update design previews"
  on storage.objects for update
  using (bucket_id = 'design-previews' and public.is_open_library_owner());

create policy "Owner delete design previews"
  on storage.objects for delete
  using (bucket_id = 'design-previews' and public.is_open_library_owner());
