import { describe, it, expect } from 'vitest';
import { isOwnerEmail } from '@/lib/auth';
import { normalizeItemQuery } from '@/lib/queries';

describe('owner authorization & query normalization', () => {
  it('matches owner email case-insensitively and rejects non-owners or blanks', () => {
    expect(isOwnerEmail('Owner@Example.com', 'owner@example.com')).toBe(true);
    expect(isOwnerEmail('hacker@example.com', 'owner@example.com')).toBe(false);
    expect(isOwnerEmail(null, 'owner@example.com')).toBe(false);
    expect(isOwnerEmail('owner@example.com', '')).toBe(false);
  });

  it('normalizes sort, page, and search filters safely', () => {
    expect(normalizeItemQuery({ tab: 'prompts', sort: 'invalid' as never, page: -2 })).toEqual({
      tab: 'prompts',
      categorySlug: undefined,
      tag: undefined,
      search: undefined,
      sort: 'newest',
      page: 1,
      pageSize: 24,
    });
  });
});
