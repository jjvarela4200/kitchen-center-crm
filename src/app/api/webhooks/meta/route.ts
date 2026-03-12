import { NextRequest, NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import { getAdapter } from '@/lib/db';
import type { CreateLeadInput, ProjectType, BudgetRange, Timeline } from '@/types/lead';

// ─── Signature verification ───────────────────────────────────────────────────

function verifySignature(rawBody: string, signatureHeader: string): boolean {
  const secret = process.env.META_APP_SECRET;
  if (!secret) return false;

  const expected = 'sha256=' + createHmac('sha256', secret).update(rawBody).digest('hex');
  try {
    return timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader));
  } catch {
    return false;
  }
}

// ─── Graph API fetch ──────────────────────────────────────────────────────────

interface MetaFieldData {
  name: string;
  values: string[];
}

interface MetaLeadResponse {
  id: string;
  field_data: MetaFieldData[];
  ad_id?: string;
  ad_name?: string;
  adset_id?: string;
  adset_name?: string;
  campaign_id?: string;
  campaign_name?: string;
  created_time?: string;
}

async function fetchMetaLead(leadgenId: string): Promise<MetaLeadResponse | null> {
  const accessToken = process.env.META_PAGE_ACCESS_TOKEN;
  if (!accessToken) {
    console.warn('[meta-webhook] META_PAGE_ACCESS_TOKEN not set — skipping Graph API fetch');
    return null;
  }

  const url = `https://graph.facebook.com/v19.0/${leadgenId}?fields=field_data,ad_id,ad_name,adset_id,adset_name,campaign_id,campaign_name&access_token=${accessToken}`;
  const res = await fetch(url);
  if (!res.ok) {
    console.error('[meta-webhook] Graph API error:', res.status, await res.text());
    return null;
  }
  return res.json();
}

// ─── Field mapping ────────────────────────────────────────────────────────────

function extractField(fieldData: MetaFieldData[], name: string): string | undefined {
  return fieldData.find((f) => f.name === name)?.values[0];
}

function mapProjectType(raw?: string): ProjectType {
  const val = (raw ?? '').toLowerCase();
  if (val.includes('kitchen')) return 'kitchen';
  if (val.includes('bathroom') || val.includes('bath')) return 'bathroom';
  if (val.includes('laundry')) return 'laundry';
  if (val.includes('closet')) return 'closet';
  return 'kitchen'; // default for a kitchen cabinet company
}

function mapBudget(raw?: string): BudgetRange | undefined {
  if (!raw) return undefined;
  const n = parseInt(raw.replace(/\D/g, ''), 10);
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

function buildCreateLeadInput(lead: MetaLeadResponse): CreateLeadInput {
  const fd = lead.field_data;

  const fullName =
    extractField(fd, 'full_name') ??
    ([extractField(fd, 'first_name'), extractField(fd, 'last_name')].filter(Boolean).join(' ') || 'Unknown');

  const noteParts: string[] = [];
  if (lead.campaign_name) noteParts.push(`Campaign: ${lead.campaign_name}`);
  if (lead.adset_name) noteParts.push(`Ad Set: ${lead.adset_name}`);
  if (lead.ad_name) noteParts.push(`Ad: ${lead.ad_name}`);
  const extraNote = extractField(fd, 'comments') ?? extractField(fd, 'message');
  if (extraNote) noteParts.push(extraNote);

  return {
    full_name: fullName,
    email: extractField(fd, 'email') ?? '',
    phone: extractField(fd, 'phone_number'),
    project_type: mapProjectType(extractField(fd, 'project_type') ?? extractField(fd, 'service')),
    budget_range: mapBudget(extractField(fd, 'budget')),
    timeline: mapTimeline(extractField(fd, 'timeline') ?? extractField(fd, 'when')),
    address: extractField(fd, 'street_address'),
    city: extractField(fd, 'city'),
    state: extractField(fd, 'state'),
    zip: extractField(fd, 'zip_code') ?? extractField(fd, 'postal_code'),
    notes: noteParts.join('\n') || undefined,
    source: 'meta_ads',
  };
}

// ─── GET — hub challenge verification ────────────────────────────────────────

export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get('hub.mode');
  const token = req.nextUrl.searchParams.get('hub.verify_token');
  const challenge = req.nextUrl.searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === process.env.META_VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

// ─── POST — lead notification ─────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get('x-hub-signature-256') ?? '';

  if (!verifySignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let payload: { object: string; entry?: Array<{ changes?: Array<{ field: string; value: { leadgen_id: string } }> }> };
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (payload.object !== 'page') {
    return NextResponse.json({ status: 'ignored' });
  }

  const adapter = getAdapter();
  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      if (change.field !== 'leadgen') continue;

      const { leadgen_id } = change.value;
      const metaLead = await fetchMetaLead(leadgen_id);
      if (!metaLead) continue;

      const input = buildCreateLeadInput(metaLead);
      await adapter.createLead(input);
      console.log(`[meta-webhook] Lead created from Meta Ads: ${input.full_name} (${input.email})`);
    }
  }

  return NextResponse.json({ status: 'ok' });
}
