import { EntryDetailServer, generateEntryMetadata } from '@/components/catalog/EntryDetailServer';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return generateEntryMetadata('ideas', slug);
}

export default async function IdeaDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <EntryDetailServer tab="ideas" slug={slug} />;
}
