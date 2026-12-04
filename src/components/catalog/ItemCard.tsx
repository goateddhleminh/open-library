'use client';

import Image from 'next/image';
import Link from 'next/link';
import { AlertTriangle, Download, ExternalLink, Github, Scale } from 'lucide-react';
import { getItemHref, IDEA_STATUS_LABELS } from '@/lib/constants';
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
  const entryHref = getItemHref(item.tab, item.slug);
  const snippet = item.content.slice(0, 220) + (item.content.length > 220 ? '...' : '');
  const promptTokens = item.tab === 'prompts' ? tokenizePromptPlaceholders(snippet) : null;
  const safeSourceUrl = sanitizeHttpUrl(item.source_url);
  const safeLiveUrl = sanitizeHttpUrl(item.live_url);
  const safePreviewUrl = sanitizeHttpUrl(item.preview_image_url);
  const isSkillMissingLicense =
    item.tab === 'skills' && (!item.license || item.license.trim().toLowerCase() === 'unknown');

  return (
    <article
      style={{ boxShadow: 'var(--shadow-card)' }}
      className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] transition-colors hover:border-[var(--border-strong)]"
    >
      {/* Design preview thumbnail with lazy-loaded next/image */}
      {item.tab === 'designs' && (
        <Link
          href={entryHref}
          className="relative block aspect-[16/10] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--bg-subtle)]"
        >
          {safePreviewUrl ? (
            <Image
              src={safePreviewUrl}
              alt={item.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              loading="lazy"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-mono text-xs text-[var(--fg-muted)]">
              No preview image
            </div>
          )}
        </Link>
      )}

      <div className="flex flex-1 flex-col p-5">
        {/* Top metadata row */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--fg-muted)]">
          <div className="flex flex-wrap items-center gap-2">
            {item.category_name && (
              <span className="font-medium text-[var(--accent)]">{item.category_name}</span>
            )}
            {item.tab === 'ideas' && item.status && (
              <span className="rounded border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--fg)]">
                {IDEA_STATUS_LABELS[item.status]}
              </span>
            )}
          </div>

          {item.tab === 'skills' && (
            isSkillMissingLicense ? (
              <span
                title="License missing or unknown — check upstream repository"
                className="inline-flex items-center gap-1 rounded border border-amber-600/35 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-amber-800 dark:text-amber-300"
              >
                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                <span>License unknown</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--fg)]">
                <Scale className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                <span>{item.license}</span>
              </span>
            )
          )}
        </div>

        {/* Title & description */}
        <Link href={entryHref} className="mt-2.5 block">
          <h3 className="line-clamp-1 font-serif text-[22px] leading-snug text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]">
            {item.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--fg-muted)]">
            {item.description}
          </p>
        </Link>

        {/* AI Tool Badges */}
        {item.tools.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Compatible AI tools">
            {item.tools.slice(0, 4).map((tool) => (
              <span
                key={tool}
                className="rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--fg)]"
              >
                {tool}
              </span>
            ))}
          </div>
        )}

        {/* Monospace excerpt for Prompt / Skill / Idea */}
        {item.tab !== 'designs' && (
          <Link
            href={entryHref}
            className="mt-3.5 block flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3 font-mono text-[11.5px] leading-relaxed text-[var(--fg)] hover:border-[var(--border-strong)]"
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
          <div className="mt-3 flex flex-wrap gap-x-2.5 gap-y-1">
            {item.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="font-mono text-[11px] text-[var(--fg-muted)]">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Ruled footer bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--bg-subtle)] px-5 py-3">
        <div className="flex min-w-0 items-center gap-2 text-xs text-[var(--fg-muted)]">
          {safeSourceUrl ? (
            <a
              href={safeSourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] min-w-0 items-center gap-1.5 truncate font-mono hover:text-[var(--fg)]"
            >
              <Github className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {item.source_author ? `@${item.source_author}` : 'Source repo'}
              </span>
            </a>
          ) : item.source_author ? (
            <span className="truncate font-mono">@{item.source_author}</span>
          ) : (
            <span className="font-mono">Open Library</span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {item.tab === 'skills' && (
            <button
              type="button"
              onClick={() => triggerMarkdownDownload(item.slug, item.content)}
              aria-label={`Download ${item.title} markdown`}
              className="tactile inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--fg)] hover:border-[var(--fg)]"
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
              className="tactile inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--fg)] hover:border-[var(--fg)]"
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
            label={item.tab === 'prompts' ? 'Copy full prompt' : 'Copy'}
          />
        </div>
      </div>
    </article>
  );
}
