import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HeroKinetic } from '@/components/landing/HeroKinetic';
import { PillarGrid } from '@/components/landing/PillarGrid';
import { FeaturedStrip } from '@/components/landing/FeaturedStrip';

describe('Landing page components (incl. empty-DB Review Focus pin)', () => {
  it('hides the hero spotlight card and shows friendly Submit CTA when database is empty', () => {
    const emptyStats = {
      totalItems: 0,
      totalCategories: 0,
      countsByTab: { prompts: 0, skills: 0, designs: 0, ideas: 0 },
    };
    render(
      <>
        <HeroKinetic stats={emptyStats} spotlightItem={null} />
        <PillarGrid stats={emptyStats} />
        <FeaturedStrip items={[]} />
      </>
    );
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy();
    expect(screen.queryByText(/Editorial SaaS Hero Architecture/i)).toBeNull();
    expect(screen.queryByText(/Owner Admin/i)).toBeNull();
    expect(screen.getByRole('link', { name: /Submit a prompt/i })).toBeTruthy();
    expect(screen.getAllByText(/prompts/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/skills/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/design examples/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/ideas/i).length).toBeGreaterThan(0);
  });
});
