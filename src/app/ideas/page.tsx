import type { Metadata } from 'next';
import { TabPageServer, type TabPageSearchParams } from '@/components/catalog/TabPageServer';

export const metadata: Metadata = {
  title: 'Ideas',
  description: 'Open AI project ideas, architecture sketches, and build notes.',
};

export default function IdeasPage({ searchParams }: { searchParams: Promise<TabPageSearchParams> }) {
  return <TabPageServer tab="ideas" searchParams={searchParams} />;
}
