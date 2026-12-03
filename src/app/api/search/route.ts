import { NextResponse } from 'next/server';
import { searchItems } from '@/lib/queries';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') ?? '').trim().slice(0, 100);
  if (!q) {
    return NextResponse.json({ items: [] });
  }
  const items = await searchItems(q, 12);
  return NextResponse.json({ items });
}
