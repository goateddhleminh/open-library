'use client';

import Link from 'next/link';
import { Download, ExternalLink, Github, Sparkles } from 'lucide-react';
import { IDEA_STATUS_LABELS } from '@/lib/constants';
import { tokenizePromptPlaceholders } from '@/lib/placeholders';
import { sanitizeHttpUrl } from '@/lib/sanitize';
import { CopyButton } from '@/components/catalog/CopyButton';
import type { LibraryItem } from '@/lib/types';

function triggerMarkdownDownload(slug: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function ItemCard({ item }: { item: LibraryItem }) {
  const snippet = item.content.slice(0, 220) + (item.content.length > 220 ? '...' : '');
  const promptTokens = item.tab === 'prompts' ? tokenizePromptPlaceholders(snippet) : null;
  const safeSourceUrl = sanitizeHttpUrl(item.source_url);
  const safeLiveUrl = sanitizeHttpUrl(item.live_url);
  const safePreviewUrl = sanitizeHttpUrl(item.preview_image_url);

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] transition-colors hover:border-[var(--border-strong)]">
      {/* Design preview image header */}
      {item.tab === 'designs' && (
        <Link href={`/item/${item.slug}`} className="block overflow-hidden border-b border-[var(--border)] bg-[var(--bg-subtle)]">
          {safePreviewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={safePreviewUrl}
              alt={item.title}
              loading="lazy"
              className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex aspect-[16/10] w-full items-center justify-center text-xs font-mono text-[var(--fg-muted)]">
              No preview image
            </div>
          )}
        </Link>
      )}

      <div className="flex flex-1 flex-col p-5">
        {/* Top badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {item.category_name && (
              <span className="rounded-full border border-[var(--border)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--accent)]">
                {item.category_name}
              </span>
            )}
            {item.tab === 'ideas' && item.status && (
              <span className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--fg)]">
                {IDEA_STATUS_LABELS[item.status]}
              </span>
            )}
          </div>

          {item.tools.length > 0 && (
            <span className="font-mono text-[11px] text-[var(--fg-muted)]">
              {item.tools.slice(0, 2).join(' · ')}
            </span>
          )}
        </div>

        {/* Title & description */}
        <Link href={`/item/${item.slug}`} className="mt-3 block">
          <h3 className="line-clamp-1 text-base font-semibold tracking-tight text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]">
            {item.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--fg-muted)]">
            {item.description}
          </p>
        </Link>

        {/* Monospace preview block for Prompts / Skills / Ideas */}
        {item.tab !== 'designs' && (
          <Link
            href={`/item/${item.slug}`}
            className="mt-3.5 block flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3 font-mono text-[11.5px] leading-relaxed text-[var(--fg-muted)] hover:border-[var(--border-strong)]"
          >
            {promptTokens ? (
              <span className="line-clamp-4 whitespace-pre-wrap">
                {promptTokens.map((tok, i) =>
                  tok.isPlaceholder ? (
                    <span
                      key={i}
                      className="rounded bg-[var(--accent-soft)] px-1 py-0.5 text-[var(--accent)]"
                    >
                      {tok.text}
                    </span>
                  ) : (
                    <span key={i}>{tok.text}</span>
                  )
                )}
              </span>
            ) : (
              <span className="line-clamp-4 whitespace-pre-wrap">{snippet}</span>
            )}
          </Link>
        )}

        {/* Tags */}
        {item.tags.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {item.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--fg-muted)]"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer actions + attribution */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--bg-subtle)] px-5 py-3">
        <div className="flex min-w-0 items-center gap-2 text-xs text-[var(--fg-muted)]">
          {safeSourceUrl ? (
            <a
              href={safeSourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-w-0 items-center gap-1.5 truncate font-mono hover:text-[var(--fg)]"
            >
              <Github className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {item.source_author ? `@${item.source_author}` : 'Source'}
              </span>
            </a>
          ) : item.source_author ? (
            <span className="truncate font-mono">@{item.source_author}</span>
          ) : (
            <span className="inline-flex items-center gap-1 font-mono">
              <Sparkles className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
              <span>Open Library</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {item.tab === 'skills' && (
            <button
              type="button"
              onClick={() => triggerMarkdownDownload(item.slug, item.content)}
              aria-label={`Download ${item.title} markdown`}
              className="tactile inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>.md</span>
            </button>
          )}

          {item.tab === 'designs' && safeLiveUrl && (
            <a
              href={safeLiveUrl}
              target="_blank"
              rel="noreferrer"
              className="tactile inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Live</span>
            </a>
          )}

          <CopyButton
            itemId={item.id}
            content={item.content}
            initialCount={item.copy_count}
            compact
          />
        </div>
      </div>
    </article>
  );
}
