import { EntryDetailServer, generateEntryMetadata } from '@/components/catalog/EntryDetailServer';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return generateEntryMetadata('designs', slug);
}

export default async function DesignDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <EntryDetailServer tab="designs" slug={slug} />;
}
