'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyButtonProps {
  itemId: string;
  content: string;
  initialCount?: number;
  compact?: boolean;
  label?: string;
}

export function CopyButton({
  itemId,
  content,
  initialCount = 0,
  compact = false,
  label = 'Copy',
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const [count, setCount] = useState(initialCount);

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // Fallback for restricted clipboard contexts
    }

    setCopied(true);
    setCount((c) => c + 1);
    setTimeout(() => setCopied(false), 1500);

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
        compact ? 'min-h-[34px] px-2.5 py-1 text-xs' : 'min-h-[40px] px-3.5 py-2 text-sm'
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
      <span>{copied ? 'Copied' : label}</span>
      {count > 0 && (
        <span className="font-mono text-[11px] opacity-70">{count}</span>
      )}
    </button>
  );
}
