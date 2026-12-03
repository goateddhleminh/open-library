import type { Metadata } from 'next';
import { TabPageServer, type TabPageSearchParams } from '@/components/catalog/TabPageServer';

export const metadata: Metadata = {
  title: 'Skills',
  description: 'Backed-up open-source GitHub SKILL.md agent skills with attribution and .md download.',
};

export default function SkillsPage({ searchParams }: { searchParams: Promise<TabPageSearchParams> }) {
  return <TabPageServer tab="skills" searchParams={searchParams} />;
}
