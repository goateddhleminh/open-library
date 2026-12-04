import type { Metadata } from 'next';
import { getFeaturedItems, getHeroSpotlightItem, getLibraryStats } from '@/lib/queries';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/constants';
import { HeroKinetic } from '@/components/landing/HeroKinetic';
import { PillarGrid } from '@/components/landing/PillarGrid';
import { FeaturedStrip } from '@/components/landing/FeaturedStrip';

export const revalidate = 60;

export const metadata: Metadata = {
  title: `${SITE_NAME} — AI Prompts, Agent Skills, UI Designs & Ideas`,
  description: SITE_DESCRIPTION,
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: `${SITE_NAME} — AI Prompts, Agent Skills, UI Designs & Ideas`,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    type: 'website',
  },
};

export default async function HomePage() {
  const [stats, featured, spotlightItem] = await Promise.all([
    getLibraryStats(),
    getFeaturedItems(6),
    getHeroSpotlightItem(),
  ]);

  return (
    <div>
      <HeroKinetic stats={stats} spotlightItem={spotlightItem} />
      <PillarGrid stats={stats} />
      <FeaturedStrip items={featured} />
    </div>
  );
}
