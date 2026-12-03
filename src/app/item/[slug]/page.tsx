import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { IDEA_STATUS_LABELS, TAB_MAP } from '@/lib/constants';
import { getItemBySlug } from '@/lib/queries';
import { ItemDetailClient } from '@/components/catalog/ItemDetailClient';

interface ItemPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ItemPageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = await getItemBySlug(slug);
  if (!item) {
    return { title: 'Item Not Found' };
  }

  return {
    title: item.title,
    description: item.description,
    openGraph: {
      title: `${item.title} · Open Library`,
      description: item.description,
      images: item.preview_image_url ? [{ url: item.preview_image_url }] : undefined,
    },
  };
}

export default async function ItemDetailPage({ params }: ItemPageProps) {
  const { slug } = await params;
  const item = await getItemBySlug(slug);
  if (!item) {
    notFound();
  }

  const tabMeta = TAB_MAP[item.tab];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href={tabMeta.href}
        className="tactile inline-flex items-center gap-1.5 text-sm text-[var(--fg-muted)] hover:text-[var(--fg)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to {tabMeta.label}</span>
      </Link>

      <header className="mt-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[var(--border)] bg-[var(--accent-soft)] px-3 py-0.5 font-mono text-xs uppercase text-[var(--accent)]">
            {tabMeta.shortLabel}
          </span>
          {item.category_name && (
            <Link
              href={`${tabMeta.href}?category=${item.category_slug ?? ''}`}
              className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-0.5 text-xs text-[var(--fg-muted)] hover:text-[var(--fg)]"
            >
              {item.category_name}
            </Link>
          )}
          {item.tab === 'ideas' && item.status && (
            <span className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-0.5 font-mono text-xs text-[var(--fg)]">
              {IDEA_STATUS_LABELS[item.status]}
            </span>
          )}
        </div>

        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--fg)] sm:text-4xl">
          {item.title}
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-[var(--fg-muted)]">
          {item.description}
        </p>

        {(item.tools.length > 0 || item.tags.length > 0) && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {item.tools.map((tool) => (
              <span
                key={tool}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-xs text-[var(--fg)]"
              >
                {tool}
              </span>
            ))}
            {item.tags.map((tag) => (
              <Link
                key={tag}
                href={`${tabMeta.href}?tag=${encodeURIComponent(tag)}`}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-xs text-[var(--fg-muted)] hover:text-[var(--fg)]"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}
      </header>

      <div className="mt-8">
        <ItemDetailClient item={item} />
      </div>
    </div>
  );
}
