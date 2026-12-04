import type { Metadata } from 'next';
import { isTabKey, SITE_NAME, SITE_URL } from '@/lib/constants';
import { getAllCategories } from '@/lib/queries';
import { SubmitForm } from '@/components/SubmitForm';
import type { TabKey } from '@/lib/types';

const title = 'Submit to Open Library';
const description =
  'Add a new AI prompt, GitHub agent skill (SKILL.md), UI design example, or project idea directly to Open Library.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/submit` },
  openGraph: {
    title: `${title} · ${SITE_NAME}`,
    description,
    url: `${SITE_URL}/submit`,
    type: 'website',
  },
};

export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const [sp, categories] = await Promise.all([searchParams, getAllCategories()]);
  const initialTab: TabKey = sp.tab && isTabKey(sp.tab) ? sp.tab : 'prompts';

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-8 border-b border-[var(--border-strong)] pb-6">
        <h1 className="font-serif text-4xl tracking-tight text-[var(--fg)] sm:text-5xl">
          Add to Open Library
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
          Publish a prompt, agent skill, UI design reference, or project idea directly to the live library. Remember to include author credit and license for third-party GitHub skills.
        </p>
      </header>

      <SubmitForm categories={categories} initialTab={initialTab} />
    </div>
  );
}
