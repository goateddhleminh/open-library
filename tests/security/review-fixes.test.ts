import { describe, it, expect } from 'vitest';
import { parseMarkdownFiles, parseJsonBackup } from '@/lib/bulk-import';
import { sanitizeHttpUrl, sanitizeRedirectPath, filterValidCategoryId } from '@/lib/sanitize';

describe('Final review Critical & Important security/reliability fixes', () => {
  it('blocks gray-matter javascript/js frontmatter eval() RCE', () => {
    let executed = false;
    (globalThis as Record<string, unknown>).__RCE_MARKER__ = () => {
      executed = true;
    };
    const malicious = '---js\n{ title: (globalThis.__RCE_MARKER__(), "Pwned") }\n---\n# Safe Heading\nBody';
    const [item] = parseMarkdownFiles(
      [{ name: 'malicious.md', content: malicious }],
      { tab: 'skills', category_id: null }
    );
    delete (globalThis as Record<string, unknown>).__RCE_MARKER__;
    expect(executed).toBe(false);
    expect(item.title).not.toBe('Pwned');
  });

  it('prevents open redirects in OAuth callback next parameter', () => {
    expect(sanitizeRedirectPath('/admin')).toBe('/admin');
    expect(sanitizeRedirectPath('/prompts?tag=ai')).toBe('/prompts?tag=ai');
    expect(sanitizeRedirectPath('@evil.com')).toBe('/admin');
    expect(sanitizeRedirectPath('.evil.com')).toBe('/admin');
    expect(sanitizeRedirectPath('//evil.com')).toBe('/admin');
    expect(sanitizeRedirectPath('/\\evil.com')).toBe('/admin');
    expect(sanitizeRedirectPath('https://evil.com')).toBe('/admin');
    expect(sanitizeRedirectPath(null)).toBe('/admin');
  });

  it('strips javascript: and non-http(s) URLs to prevent stored XSS', () => {
    expect(sanitizeHttpUrl('https://github.com/vercel/ai')).toBe('https://github.com/vercel/ai');
    expect(sanitizeHttpUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeHttpUrl('data:text/html,<script>alert(1)</script>')).toBeNull();

    const { items } = parseJsonBackup(
      JSON.stringify({
        items: [
          {
            title: 'XSS Test',
            tab: 'skills',
            content: 'Hello',
            source_url: 'javascript:alert(1)',
            live_url: 'javascript:void(0)',
            preview_image_url: 'data:text/html,evil',
          },
        ],
      })
    );
    expect(items[0].source_url).toBeNull();
    expect(items[0].live_url).toBeNull();
    expect(items[0].preview_image_url).toBeNull();
  });

  it('nulls out unknown or non-UUID category_id values during JSON backup restore', () => {
    const validIds = new Set(['11111111-1111-1111-1111-111111111111']);
    expect(filterValidCategoryId('11111111-1111-1111-1111-111111111111', validIds)).toBe(
      '11111111-1111-1111-1111-111111111111'
    );
    expect(filterValidCategoryId('22222222-2222-2222-2222-222222222222', validIds)).toBeNull();
    expect(filterValidCategoryId('not-a-uuid', validIds)).toBeNull();
    expect(filterValidCategoryId(null, validIds)).toBeNull();
  });
});
