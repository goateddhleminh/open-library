import { EntryDetailServer, generateEntryMetadata } from '@/components/catalog/EntryDetailServer';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return generateEntryMetadata('skills', slug);
}

export default async function SkillDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <EntryDetailServer tab="skills" slug={slug} />;
}
