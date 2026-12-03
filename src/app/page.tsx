import { getFeaturedItems, getLibraryStats } from '@/lib/queries';
import { HeroKinetic } from '@/components/landing/HeroKinetic';
import { PillarGrid } from '@/components/landing/PillarGrid';
import { FeaturedStrip } from '@/components/landing/FeaturedStrip';

export const revalidate = 60;

export default async function HomePage() {
  const [stats, featured] = await Promise.all([getLibraryStats(), getFeaturedItems(6)]);

  return (
    <div>
      <HeroKinetic stats={stats} />
      <PillarGrid stats={stats} />
      <FeaturedStrip items={featured} />
    </div>
  );
}
