import { EntryDetailServer, generateEntryMetadata } from '@/components/catalog/EntryDetailServer';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return generateEntryMetadata('prompts', slug);
}

export default async function PromptDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <EntryDetailServer tab="prompts" slug={slug} />;
}
