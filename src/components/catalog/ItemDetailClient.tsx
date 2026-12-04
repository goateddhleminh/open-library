'use client';

import { useState } from 'react';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Code, Download, ExternalLink, FileText, Github } from 'lucide-react';
import { CopyButton } from '@/components/catalog/CopyButton';
import { tokenizePromptPlaceholders } from '@/lib/placeholders';
import { sanitizeHttpUrl } from '@/lib/sanitize';
import type { LibraryItem } from '@/lib/types';

export function ItemDetailClient({ item }: { item: LibraryItem }) {
  const [viewMode, setViewMode] = useState<'formatted' | 'raw'>(
    item.tab === 'prompts' ? 'raw' : 'formatted'
  );
  const safeSourceUrl = sanitizeHttpUrl(item.source_url);
  const safeLiveUrl = sanitizeHttpUrl(item.live_url);
  const safePreviewUrl = sanitizeHttpUrl(item.preview_image_url);
  const excerpt = item.content.slice(0, 260) + (item.content.length > 260 ? '...' : '');

  const handleDownload = () => {
    const blob = new Blob([item.content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.slug}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <CopyButton
            itemId={item.id}
            content={item.content}
            initialCount={item.copy_count}
            label={
              item.tab === 'skills'
                ? 'Copy SKILL.md'
                : item.tab === 'prompts'
                  ? 'Copy full prompt'
                  : 'Copy content'
            }
          />
          {item.content.length > 260 && (
            <CopyButton
              itemId={item.id}
              content={excerpt}
              initialCount={item.copy_count}
              label="Copy excerpt"
              incrementCounter={false}
            />
          )}
          {item.tab === 'skills' && (
            <button
              type="button"
              onClick={handleDownload}
              className="tactile inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2 text-sm font-medium text-[var(--fg)] hover:border-[var(--accent)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download .md</span>
            </button>
          )}
          {safeSourceUrl && (
            <a
              href={safeSourceUrl}
              target="_blank"
              rel="noreferrer"
              className="tactile inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 py-2 text-sm font-medium text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span>{item.source_author ? `@${item.source_author}` : 'Original Repo'}</span>
            </a>
          )}
          {safeLiveUrl && (
            <a
              href={safeLiveUrl}
              target="_blank"
              rel="noreferrer"
              className="tactile inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 py-2 text-sm font-medium text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>Live Demo</span>
            </a>
          )}
        </div>

        {/* Formatted / Raw toggle */}
        <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-1">
          <button
            type="button"
            onClick={() => setViewMode('formatted')}
            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
              viewMode === 'formatted'
                ? 'bg-[var(--bg-elevated)] text-[var(--fg)] shadow-sm'
                : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
            }`}
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Rendered</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('raw')}
            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
              viewMode === 'raw'
                ? 'bg-[var(--bg-elevated)] text-[var(--fg)] shadow-sm'
                : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
            }`}
          >
            <Code className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Raw</span>
          </button>
        </div>
      </div>

      {/* Preview Image via next/image */}
      {safePreviewUrl && (
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)]">
          <Image
            src={safePreviewUrl}
            alt={item.title}
            fill
            sizes="(max-width: 1024px) 100vw, 896px"
            priority
            className="object-contain"
          />
        </div>
      )}

      {/* Content Body */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 sm:p-8">
        {viewMode === 'raw' ? (
          <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-sm leading-relaxed text-[var(--fg)]">
            {item.tab === 'prompts'
              ? tokenizePromptPlaceholders(item.content).map((tok, i) =>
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
                )
              : item.content}
          </pre>
        ) : (
          <div className="prose prose-sm max-w-none space-y-4 text-sm leading-relaxed text-[var(--fg)] [&_code]:rounded [&_code]:bg-[var(--bg-subtle)] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_h1]:text-2xl [&_h1]:font-semibold [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:text-base [&_h3]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-[var(--border)] [&_pre]:bg-[var(--bg-subtle)] [&_pre]:p-4">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.content}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
