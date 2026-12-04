import { NextResponse } from 'next/server';
import { getAllSearchIndexItems, searchItems } from '@/lib/queries';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  if (searchParams.get('index') === '1') {
    const items = await getAllSearchIndexItems();
    return NextResponse.json(
      { items },
      { headers: { 'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300' } }
    );
  }

  const q = (searchParams.get('q') ?? '').trim().slice(0, 100);
  if (!q) {
    return NextResponse.json({ items: [] });
  }
  const items = await searchItems(q, 12);
  return NextResponse.json({ items });
}
