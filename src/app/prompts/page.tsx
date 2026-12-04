import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL } from '@/lib/constants';
import { TabPageServer, type TabPageSearchParams } from '@/components/catalog/TabPageServer';

const title = 'AI Prompts';
const description =
  'Browse ready-to-use AI prompts for vibe coding, web design, animation, and writing with placeholder highlighting and one-click copy.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/prompts` },
  openGraph: {
    title: `${title} · ${SITE_NAME}`,
    description,
    url: `${SITE_URL}/prompts`,
    type: 'website',
  },
};

export default function PromptsPage({ searchParams }: { searchParams: Promise<TabPageSearchParams> }) {
  return <TabPageServer tab="prompts" searchParams={searchParams} />;
}
