'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyButtonProps {
  itemId: string;
  content: string;
  initialCount?: number;
  compact?: boolean;
  label?: string;
  incrementCounter?: boolean;
}

const DEBOUNCE_WINDOW_MS = 60_000;

export function CopyButton({
  itemId,
  content,
  initialCount = 0,
  compact = false,
  label = 'Copy',
  incrementCounter = true,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const [count, setCount] = useState(initialCount);

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }

    setCopied(true);
    setTimeout(() => setCopied(false), 2000);

    if (!incrementCounter) return;

    // Debounce per item per browser session so one user cannot spam the copy counter
    const storageKey = `ol_copied_${itemId}`;
    let shouldIncrement = true;
    try {
      const lastTs = Number(window.sessionStorage.getItem(storageKey) ?? '0');
      if (lastTs && Date.now() - lastTs < DEBOUNCE_WINDOW_MS) {
        shouldIncrement = false;
      } else {
        window.sessionStorage.setItem(storageKey, String(Date.now()));
      }
    } catch {
      // sessionStorage unavailable
    }

    if (!shouldIncrement) return;

    setCount((c) => c + 1);
    try {
      await fetch(`/api/items/${itemId}/copy`, { method: 'POST' });
    } catch {
      // Non-blocking counter increment
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? 'Copied to clipboard' : `${label} to clipboard`}
      className={`tactile inline-flex cursor-pointer items-center gap-1.5 rounded-lg border font-medium ${
        compact ? 'min-h-[44px] px-3 py-1.5 text-xs' : 'min-h-[44px] px-3.5 py-2 text-sm'
      } ${
        copied
          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
          : 'border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--fg)] hover:border-[var(--accent)]'
      }`}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{copied ? 'Copied ✓' : label}</span>
      {incrementCounter && count > 0 && (
        <span className="font-mono text-[11px] tabular-nums opacity-75">{count}</span>
      )}
    </button>
  );
}
