import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.json({ ok: true, supabase: 'unconfigured' });
  }

  const { error } = await supabase.from('categories').select('id', { count: 'exact', head: true });
  if (error) {
    return NextResponse.json({ ok: false, error: 'Database ping failed' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, supabase: 'connected' });
}
