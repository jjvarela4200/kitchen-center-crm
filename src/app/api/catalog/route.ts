import { NextResponse } from 'next/server';
import { getAdapter } from '@/lib/db';

export async function GET() {
  try {
    const items = await getAdapter().getCatalogItems(true);
    return NextResponse.json({ items });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to fetch catalog' }, { status: 500 });
  }
}
