import type { Lead } from './lead';

export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'declined' | 'expired';

export interface QuoteItem {
  id: string;
  quote_id: string;
  catalog_item_id: string | null;
  sku: string | null;
  name: string;
  description: string | null;
  width_in: number | null;
  height_in: number | null;
  depth_in: number | null;
  finish_color: string | null;
  door_style: string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
  sort_order: number;
}

export interface Quote {
  id: string;
  quote_number: string;
  lead_id: string;
  created_by: string | null;
  status: QuoteStatus;
  subtotal: number;
  discount_pct: number;
  tax_pct: number;
  total: number;
  notes: string | null;
  terms: string | null;
  valid_until: string | null;
  sent_at: string | null;
  created_at: string;
  updated_at: string;
  lead?: Lead;
  items?: QuoteItem[];
}

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  draft: 'Draft',
  sent: 'Sent',
  accepted: 'Accepted',
  declined: 'Declined',
  expired: 'Expired',
};
