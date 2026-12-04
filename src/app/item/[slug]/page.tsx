import { notFound, permanentRedirect } from 'next/navigation';
import { getItemHref } from '@/lib/constants';
import { getItemBySlug } from '@/lib/queries';

export default async function LegacyItemRedirectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getItemBySlug(slug);
  if (!item) {
    notFound();
  }
  permanentRedirect(getItemHref(item.tab, item.slug));
}
