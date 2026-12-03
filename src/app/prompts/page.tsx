import type { Metadata } from 'next';
import { TabPageServer, type TabPageSearchParams } from '@/components/catalog/TabPageServer';

export const metadata: Metadata = {
  title: 'Prompts',
  description: 'Reusable AI prompts organized by theme with one-click copy and placeholder highlighting.',
};

export default function PromptsPage({ searchParams }: { searchParams: Promise<TabPageSearchParams> }) {
  return <TabPageServer tab="prompts" searchParams={searchParams} />;
}
