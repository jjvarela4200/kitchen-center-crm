import { NextRequest, NextResponse } from 'next/server';
import { getAdapter } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const leadId = request.nextUrl.searchParams.get('leadId') ?? undefined;
    const quotes = await getAdapter().getQuotes(leadId);
    return NextResponse.json({ quotes });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to fetch quotes' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.leadId) {
      return NextResponse.json({ error: 'leadId is required' }, { status: 400 });
    }
    const quote = await getAdapter().createQuote(body.leadId);
    return NextResponse.json({ quote }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to create quote' }, { status: 500 });
  }
}
