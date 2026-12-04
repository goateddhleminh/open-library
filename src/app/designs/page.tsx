import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL } from '@/lib/constants';
import { TabPageServer, type TabPageSearchParams } from '@/components/catalog/TabPageServer';

const title = 'UI Design Examples';
const description =
  'Curated UI design references, layout previews, live demos, and prompt recipes for modern web interfaces.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/designs` },
  openGraph: {
    title: `${title} · ${SITE_NAME}`,
    description,
    url: `${SITE_URL}/designs`,
    type: 'website',
  },
};

export default function DesignsPage({ searchParams }: { searchParams: Promise<TabPageSearchParams> }) {
  return <TabPageServer tab="designs" searchParams={searchParams} />;
}
