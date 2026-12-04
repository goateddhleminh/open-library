import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ItemCard } from '@/components/catalog/ItemCard';
import type { LibraryItem } from '@/lib/types';

const skillItem: LibraryItem = {
  id: '11111111-1111-1111-1111-111111111111',
  slug: 'apple-design-skill',
  tab: 'skills',
  category_id: 'c1',
  category_name: 'UI & Design',
  category_slug: 'ui-design',
  title: 'Apple Design Skill',
  description: 'Fluid motion guidelines.',
  content: '# Apple Design\nUse springs.',
  tags: ['motion', 'ui'],
  tools: ['Claude', 'Cursor'],
  source_url: 'https://github.com/example/apple-design',
  source_author: 'example',
  license: null,
  preview_image_url: null,
  live_url: null,
  status: null,
  copy_count: 12,
  is_featured: false,
  created_at: '2026-12-03T00:00:00Z',
  updated_at: '2026-12-03T00:00:00Z',
};

describe('ItemCard', () => {
  it('renders attribution, tool badges, missing-license warning, copy, and .md download for skills', () => {
    render(<ItemCard item={skillItem} />);
    expect(screen.getByText('Apple Design Skill')).toBeTruthy();
    expect(screen.getByText('@example')).toBeTruthy();
    expect(screen.getByText('Claude')).toBeTruthy();
    expect(screen.getByText('Cursor')).toBeTruthy();
    expect(screen.getByText(/License unknown/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /copy/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /download/i })).toBeTruthy();
  });
});
