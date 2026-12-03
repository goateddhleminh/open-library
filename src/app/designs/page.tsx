import type { Metadata } from 'next';
import { TabPageServer, type TabPageSearchParams } from '@/components/catalog/TabPageServer';

export const metadata: Metadata = {
  title: 'Design Examples',
  description: 'Curated UI design references, previews, and style prompts.',
};

export default function DesignsPage({ searchParams }: { searchParams: Promise<TabPageSearchParams> }) {
  return <TabPageServer tab="designs" searchParams={searchParams} />;
}
