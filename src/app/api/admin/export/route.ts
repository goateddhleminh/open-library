import { NextResponse } from 'next/server';
import { requireOwnerSession } from '@/lib/auth';
import { createServerSupabase } from '@/lib/supabase/server';

export async function GET() {
  const auth = await requireOwnerSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }

  const [{ data: categories }, { data: items }] = await Promise.all([
    supabase.from('categories').select('*').order('tab').order('sort_order'),
    supabase.from('items').select('*').order('created_at', { ascending: false }),
  ]);

  const date = new Date().toISOString().slice(0, 10);
  const body = JSON.stringify(
    {
      exported_at: new Date().toISOString(),
      version: 1,
      categories: categories ?? [],
      items: items ?? [],
    },
    null,
    2
  );

  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="open-library-backup-${date}.json"`,
    },
  });
}
