import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertTriangle, ArrowLeft, Calendar, Scale } from 'lucide-react';
import { getItemHref, IDEA_STATUS_LABELS, SITE_NAME, SITE_URL, TAB_MAP } from '@/lib/constants';
import { getItemByTabAndSlug, getRelatedItems } from '@/lib/queries';
import { ItemDetailClient } from '@/components/catalog/ItemDetailClient';
import { ItemCard } from '@/components/catalog/ItemCard';
import type { TabKey } from '@/lib/types';

export async function generateEntryMetadata(tab: TabKey, slug: string): Promise<Metadata> {
  const item = await getItemByTabAndSlug(tab, slug);
  if (!item) {
    return { title: 'Entry Not Found' };
  }

  const tabMeta = TAB_MAP[tab];
  const canonicalUrl = `${SITE_URL}${getItemHref(tab, item.slug)}`;
  const ogParams = new URLSearchParams({
    title: item.title,
    section: tabMeta.label,
    ...(item.category_name ? { category: item.category_name } : {}),
  });
  const ogImageUrl = item.preview_image_url || `${SITE_URL}/api/og?${ogParams.toString()}`;

  return {
    title: item.title,
    description: item.description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: 'article',
      url: canonicalUrl,
      title: `${item.title} · ${SITE_NAME}`,
      description: item.description,
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: item.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${item.title} · ${SITE_NAME}`,
      description: item.description,
      images: [ogImageUrl],
    },
  };
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export async function EntryDetailServer({ tab, slug }: { tab: TabKey; slug: string }) {
  const item = await getItemByTabAndSlug(tab, slug);
  if (!item) {
    notFound();
  }

  const tabMeta = TAB_MAP[tab];
  const related = await getRelatedItems(tab, item.id, item.category_id, 3);
  const canonicalUrl = `${SITE_URL}${getItemHref(tab, item.slug)}`;

  const isSkillMissingLicense =
    item.tab === 'skills' && (!item.license || item.license.trim().toLowerCase() === 'unknown');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': item.tab === 'skills' ? 'SoftwareSourceCode' : 'CreativeWork',
    name: item.title,
    description: item.description,
    url: canonicalUrl,
    datePublished: item.created_at,
    dateModified: item.updated_at,
    keywords: [...item.tags, ...item.tools].join(', '),
    ...(item.source_author
      ? { author: { '@type': 'Person', name: item.source_author } }
      : {}),
    ...(item.source_url ? { codeRepository: item.source_url } : {}),
    ...(item.license ? { license: item.license } : {}),
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href={tabMeta.href}
        className="tactile inline-flex min-h-[44px] items-center gap-1.5 text-sm text-[var(--fg-muted)] hover:text-[var(--fg)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to {tabMeta.label}</span>
      </Link>

      <header className="mt-4 space-y-4 border-b border-[var(--border)] pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href={tabMeta.href}
            className="rounded-md border border-[var(--border)] bg-[var(--accent-soft)] px-2.5 py-1 font-medium text-[var(--accent)]"
          >
            {tabMeta.shortLabel}
          </Link>
          {item.category_name && (
            <Link
              href={`${tabMeta.href}?category=${item.category_slug ?? ''}`}
              className="rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--fg-muted)] hover:text-[var(--fg)]"
            >
              {item.category_name}
            </Link>
          )}
          {item.tab === 'ideas' && item.status && (
            <span className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-[var(--fg)]">
              {IDEA_STATUS_LABELS[item.status]}
            </span>
          )}
          <span className="inline-flex items-center gap-1 font-mono text-[var(--fg-muted)]">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <time dateTime={item.created_at}>{formatDate(item.created_at)}</time>
          </span>
        </div>

        <h1 className="font-serif text-4xl tracking-tight text-[var(--fg)] sm:text-5xl">
          {item.title}
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-[var(--fg-muted)]">
          {item.description}
        </p>

        {/* License status for Skills */}
        {item.tab === 'skills' && (
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            {isSkillMissingLicense ? (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-600/35 bg-amber-500/10 px-2.5 py-1 font-medium text-amber-800 dark:text-amber-300">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>License unknown — verify upstream repo before commercial use</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[var(--fg)]">
                <Scale className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>License: {item.license}</span>
              </span>
            )}
          </div>
        )}

        {/* Tool Badges & Tags */}
        {(item.tools.length > 0 || item.tags.length > 0) && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {item.tools.map((tool) => (
              <Link
                key={tool}
                href={`${tabMeta.href}?tool=${encodeURIComponent(tool)}`}
                className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {tool}
              </Link>
            ))}
            {item.tags.map((tag) => (
              <Link
                key={tag}
                href={`${tabMeta.href}?tag=${encodeURIComponent(tag)}`}
                className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-xs text-[var(--fg-muted)] hover:text-[var(--fg)]"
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

      {/* Related Entries */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-[var(--border)] pt-10">
          <h2 className="font-serif text-2xl tracking-tight text-[var(--fg)]">
            Related {tabMeta.label}
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {related.map((rel) => (
              <ItemCard key={rel.id} item={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
