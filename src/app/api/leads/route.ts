import { NextRequest, NextResponse } from 'next/server';
import { getAdapter } from '@/lib/db';
import type { LeadFilter, LeadStatus, ProjectType } from '@/types/lead';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const filter: LeadFilter = {
      status: (searchParams.get('status') as LeadStatus) || undefined,
      project_type: (searchParams.get('project_type') as ProjectType) || undefined,
      search: searchParams.get('search') || undefined,
    };
    const adapter = getAdapter();
    const leads = await adapter.getLeads(filter);
    return NextResponse.json({ leads });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to fetch leads' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.full_name || !body.email || !body.project_type) {
      return NextResponse.json({ error: 'full_name, email, and project_type are required' }, { status: 400 });
    }
    const adapter = getAdapter();
    const lead = await adapter.createLead(body);
    return NextResponse.json({ lead }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to create lead' }, { status: 500 });
  }
}
