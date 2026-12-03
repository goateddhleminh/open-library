import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: 'Invalid item id.' }, { status: 400 });
  }

  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.json({ copy_count: 0 });
  }

  const { data, error } = await supabase.rpc('increment_copy_count', {
    target_item_id: id,
  });

  if (error) {
    return NextResponse.json({ error: 'Could not increment copy count.' }, { status: 500 });
  }

  return NextResponse.json({ copy_count: data ?? 0 });
}
