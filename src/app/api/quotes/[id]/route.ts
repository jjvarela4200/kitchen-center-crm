import { NextRequest, NextResponse } from 'next/server';
import { getAdapter } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const quote = await getAdapter().getQuoteById(id);
    if (!quote) return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
    return NextResponse.json({ quote });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to fetch quote' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const quote = await getAdapter().updateQuote(id, body);
    return NextResponse.json({ quote });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to update quote' }, { status: 500 });
  }
}
