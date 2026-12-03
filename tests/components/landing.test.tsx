import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HeroKinetic } from '@/components/landing/HeroKinetic';
import { PillarGrid } from '@/components/landing/PillarGrid';

describe('Landing page components (incl. empty-DB Review Focus pin)', () => {
  it('renders cleanly with zero stats on a fresh unseeded database', () => {
    const emptyStats = {
      totalItems: 0,
      totalCategories: 0,
      countsByTab: { prompts: 0, skills: 0, designs: 0, ideas: 0 },
    };
    render(
      <>
        <HeroKinetic stats={emptyStats} />
        <PillarGrid stats={emptyStats} />
      </>
    );
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy();
    expect(screen.getAllByText(/prompts/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/skills/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/design examples/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/ideas/i).length).toBeGreaterThan(0);
  });
});
