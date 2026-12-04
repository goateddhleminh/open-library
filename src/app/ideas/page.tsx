import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL } from '@/lib/constants';
import { TabPageServer, type TabPageSearchParams } from '@/components/catalog/TabPageServer';

const title = 'AI Project Ideas';
const description =
  'Open AI project ideas, architecture sketches, and build notes tracked from spark to shipped.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/ideas` },
  openGraph: {
    title: `${title} · ${SITE_NAME}`,
    description,
    url: `${SITE_URL}/ideas`,
    type: 'website',
  },
};

export default function IdeasPage({ searchParams }: { searchParams: Promise<TabPageSearchParams> }) {
  return <TabPageServer tab="ideas" searchParams={searchParams} />;
}
