import { describe, it, expect } from 'vitest';
import { slugify, dedupeSlug } from '@/lib/slug';
import { isTabKey, TABS } from '@/lib/constants';
import { APPLE_SPRING } from '@/lib/motion';

describe('slug and domain constants', () => {
  it('slugifies titles with unicode and symbols cleanly', () => {
    expect(slugify('React 3D Hero — Glass & Spring!')).toBe('react-3d-hero-glass-spring');
    expect(slugify('   ')).toBe('untitled');
  });

  it('deduplicates colliding slugs sequentially', () => {
    const used = new Set(['my-skill', 'my-skill-2']);
    expect(dedupeSlug('my-skill', used)).toBe('my-skill-3');
  });

  it('exposes exactly the 4 pillar tabs and validates TabKey', () => {
    expect(TABS.map((t) => t.key)).toEqual(['prompts', 'skills', 'designs', 'ideas']);
    expect(isTabKey('skills')).toBe(true);
    expect(isTabKey('other')).toBe(false);
  });

  it('uses critically damped Apple spring defaults', () => {
    expect(APPLE_SPRING).toMatchObject({ type: 'spring', bounce: 0 });
  });
});
