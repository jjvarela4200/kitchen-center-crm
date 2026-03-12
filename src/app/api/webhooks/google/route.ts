import { NextRequest, NextResponse } from 'next/server';
import { getAdapter } from '@/lib/db';
import type { CreateLeadInput, ProjectType, BudgetRange, Timeline } from '@/types/lead';

// Google Lead Form Extensions webhook
// Docs: https://support.google.com/google-ads/answer/12595507

interface GoogleColumnData {
  column_name: string;
  string_value?: string;
}

interface GoogleLeadPayload {
  google_key: string;
  lead_id: string;
  api_version: string;
  form_id: string;
  campaign_id?: string;
  adgroup_id?: string;
  creative_id?: string;
  gcl_id?: string;
  is_test?: boolean;
  submission_datetime_seconds?: number;
  user_column_data: GoogleColumnData[];
}

// ─── Field helpers ────────────────────────────────────────────────────────────

function getField(data: GoogleColumnData[], name: string): string | undefined {
  return data.find((c) => c.column_name === name)?.string_value;
}

function mapProjectType(raw?: string): ProjectType {
  const val = (raw ?? '').toLowerCase();
  if (val.includes('kitchen')) return 'kitchen';
  if (val.includes('bathroom') || val.includes('bath')) return 'bathroom';
  if (val.includes('laundry')) return 'laundry';
  if (val.includes('closet')) return 'closet';
  return 'kitchen';
}

function mapBudget(raw?: string): BudgetRange | undefined {
  if (!raw) return undefined;
  const n = parseInt(raw.replace(/\D/g, ''), 10);
  if (isNaN(n)) return undefined;
  if (n < 5000) return 'under_5k';
  if (n < 10000) return '5k_10k';
  if (n < 20000) return '10k_20k';
  if (n < 50000) return '20k_50k';
  return 'over_50k';
}

function mapTimeline(raw?: string): Timeline | undefined {
  if (!raw) return undefined;
  const val = raw.toLowerCase();
  if (val.includes('asap') || val.includes('immediately')) return 'asap';
  if (val.includes('1') && val.includes('3')) return '1_3_months';
  if (val.includes('3') && val.includes('6')) return '3_6_months';
  if (val.includes('6')) return '6_plus_months';
  return 'planning';
}

// ─── POST ─────────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  let payload: GoogleLeadPayload;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  // Verify the shared secret Google sends with every submission
  const expectedKey = process.env.GOOGLE_WEBHOOK_KEY;
  if (expectedKey && payload.google_key !== expectedKey) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Skip test submissions in production
  if (payload.is_test && process.env.NODE_ENV === 'production') {
    console.log('[google-webhook] Skipping test lead');
    return NextResponse.json({ status: 'ignored' });
  }

  const cols = payload.user_column_data ?? [];

  const firstName = getField(cols, 'FIRST_NAME') ?? '';
  const lastName = getField(cols, 'LAST_NAME') ?? '';
  const fullName =
    getField(cols, 'FULL_NAME') ??
    ([firstName, lastName].filter(Boolean).join(' ') || 'Unknown');

  const noteParts: string[] = [];
  if (payload.campaign_id) noteParts.push(`Campaign ID: ${payload.campaign_id}`);
  if (payload.gcl_id) noteParts.push(`GCLID: ${payload.gcl_id}`);
  const extraNote = getField(cols, 'MESSAGE') ?? getField(cols, 'COMMENTS');
  if (extraNote) noteParts.push(extraNote);

  const input: CreateLeadInput = {
    full_name: fullName,
    email: getField(cols, 'EMAIL') ?? '',
    phone: getField(cols, 'PHONE_NUMBER'),
    project_type: mapProjectType(getField(cols, 'PROJECT_TYPE') ?? getField(cols, 'SERVICE')),
    budget_range: mapBudget(getField(cols, 'BUDGET')),
    timeline: mapTimeline(getField(cols, 'TIMELINE')),
    city: getField(cols, 'CITY'),
    state: getField(cols, 'STATE'),
    zip: getField(cols, 'POSTAL_CODE') ?? getField(cols, 'ZIP'),
    notes: noteParts.join('\n') || undefined,
    source: 'google_ads',
  };

  await getAdapter().createLead(input);
  console.log(`[google-webhook] Lead created from Google Ads: ${input.full_name} (${input.email})`);

  return NextResponse.json({ status: 'ok' });
}
