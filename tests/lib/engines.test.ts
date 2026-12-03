import { describe, it, expect } from 'vitest';
import { tokenizePromptPlaceholders } from '@/lib/placeholders';
import { parseMarkdownFiles, parseJsonBackup } from '@/lib/bulk-import';
import { resolveGitHubRawCandidates } from '@/lib/github-import';
import { validateImageFile } from '@/lib/image-compress';

describe('utility engines (incl. Review Focus pins)', () => {
  it('highlights [placeholder] tokens in prompts', () => {
    const tokens = tokenizePromptPlaceholders('Build a [framework] app for [topic].');
    expect(tokens.filter((t) => t.isPlaceholder).map((t) => t.text)).toEqual([
      '[framework]',
      '[topic]',
    ]);
  });

  it('parses bulk .md files with frontmatter, broken frontmatter, and colliding titles', () => {
    const parsed = parseMarkdownFiles(
      [
        {
          name: 'alpha.md',
          content: '---\ntitle: Alpha Skill\ndescription: Fast helper\ntags: [ai, dev]\n---\n# Body',
        },
        {
          name: 'broken.md',
          content: '---\ntitle: [unclosed\n---\n# Fallback Heading\nBody text',
        },
        { name: 'alpha-copy.md', content: '# Alpha Skill\nSecond copy' },
      ],
      { tab: 'skills', category_id: null },
      new Set(['alpha-skill'])
    );
    expect(parsed).toHaveLength(3);
    expect(parsed[0].slug).toBe('alpha-skill-2');
    expect(parsed[0].tags).toEqual(['ai', 'dev']);
    expect(parsed[1].title).toBe('Fallback Heading');
    expect(parsed[2].slug).toBe('alpha-skill-3');
  });

  it('validates JSON backup arrays and reports malformed items', () => {
    const res = parseJsonBackup(
      JSON.stringify({
        items: [
          { title: 'Ok', tab: 'prompts', content: 'Hi', description: 'Desc' },
          { title: '' },
        ],
      })
    );
    expect(res.items).toHaveLength(1);
    expect(res.errors.length).toBeGreaterThan(0);
  });

  it('resolves valid GitHub URLs and rejects SSRF / non-GitHub hosts', () => {
    const ok = resolveGitHubRawCandidates('https://github.com/vercel/ai');
    expect(ok.author).toBe('vercel');
    expect(ok.urls[0]).toContain('https://raw.githubusercontent.com/vercel/ai/');
    expect(() => resolveGitHubRawCandidates('http://127.0.0.1:3000/SKILL.md')).toThrow();
    expect(() => resolveGitHubRawCandidates('https://evil.example.com/SKILL.md')).toThrow();
  });

  it('rejects non-image or oversized (>10MB) files before compression', () => {
    expect(validateImageFile({ type: 'image/png', size: 1024 })).toEqual({ ok: true });
    expect(validateImageFile({ type: 'image/svg+xml', size: 500 }).ok).toBe(false);
    expect(validateImageFile({ type: 'image/png', size: 12 * 1024 * 1024 }).ok).toBe(false);
  });
});
