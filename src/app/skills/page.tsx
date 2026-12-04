import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL } from '@/lib/constants';
import { TabPageServer, type TabPageSearchParams } from '@/components/catalog/TabPageServer';

const title = 'Agent Skills (SKILL.md)';
const description =
  'Explore curated open-source GitHub SKILL.md agent skills with original author credit, license info, and one-click .md download.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/skills` },
  openGraph: {
    title: `${title} · ${SITE_NAME}`,
    description,
    url: `${SITE_URL}/skills`,
    type: 'website',
  },
};

export default function SkillsPage({ searchParams }: { searchParams: Promise<TabPageSearchParams> }) {
  return <TabPageServer tab="skills" searchParams={searchParams} />;
}
