import { NextRequest, NextResponse } from 'next/server';
import { getAdapter } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const adapter = getAdapter();
    const lead = await adapter.getLeadById(id);
    if (!lead) return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    const quotes = await adapter.getQuotes(id);
    return NextResponse.json({ lead, quotes });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to fetch lead' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const adapter = getAdapter();
    const lead = await adapter.updateLead(id, body);
    return NextResponse.json({ lead });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to update lead' }, { status: 500 });
  }
}
