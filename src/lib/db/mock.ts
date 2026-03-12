import type { CRMAdapter } from './adapter';
import type { Lead, CreateLeadInput, LeadFilter } from '@/types/lead';
import type { Quote, QuoteItem } from '@/types/quote';
import type { CabinetItem } from '@/types/catalog';

const MOCK_LEADS: Lead[] = [
  {
    id: 'lead-1',
    full_name: 'Sarah Johnson',
    email: 'sarah.johnson@example.com',
    phone: '(512) 555-0101',
    project_type: 'kitchen',
    budget_range: '20k_50k',
    timeline: '3_6_months',
    address: '1402 Brentwood Dr',
    city: 'Austin',
    state: 'TX',
    zip: '78701',
    notes: 'Full kitchen remodel, wants white shaker cabinets with quartz counters.',
    status: 'new',
    assigned_to: null,
    source: 'website',
    blueprint_urls: null,
    created_at: '2026-03-01T10:00:00Z',
    updated_at: '2026-03-01T10:00:00Z',
  },
  {
    id: 'lead-2',
    full_name: 'Marcus Rivera',
    email: 'marcus.r@example.com',
    phone: '(737) 555-0202',
    project_type: 'kitchen',
    budget_range: '10k_20k',
    timeline: '1_3_months',
    address: '890 Lakewood Ave',
    city: 'Round Rock',
    state: 'TX',
    zip: '78664',
    notes: 'Wants to replace just the base cabinets, keeping existing uppers.',
    status: 'contacted',
    assigned_to: null,
    source: 'referral',
    blueprint_urls: null,
    created_at: '2026-03-03T14:30:00Z',
    updated_at: '2026-03-04T09:00:00Z',
  },
  {
    id: 'lead-3',
    full_name: 'Angela Wu',
    email: 'angela.wu@example.com',
    phone: '(512) 555-0303',
    project_type: 'bathroom',
    budget_range: '5k_10k',
    timeline: '3_6_months',
    address: '325 Maple St',
    city: 'Cedar Park',
    state: 'TX',
    zip: '78613',
    notes: 'Master bath vanity replacement.',
    status: 'qualified',
    assigned_to: null,
    source: 'social',
    blueprint_urls: null,
    created_at: '2026-03-05T11:00:00Z',
    updated_at: '2026-03-06T16:00:00Z',
  },
  {
    id: 'lead-4',
    full_name: 'James Thornton',
    email: 'j.thornton@example.com',
    phone: '(512) 555-0404',
    project_type: 'kitchen',
    budget_range: 'over_50k',
    timeline: '6_plus_months',
    address: '5711 River Oaks Blvd',
    city: 'Austin',
    state: 'TX',
    zip: '78731',
    notes: 'New construction custom kitchen, high-end finishes.',
    status: 'quoted',
    assigned_to: null,
    source: 'referral',
    blueprint_urls: null,
    created_at: '2026-02-20T09:00:00Z',
    updated_at: '2026-03-08T10:00:00Z',
  },
  {
    id: 'lead-5',
    full_name: 'Diana Patel',
    email: 'diana.patel@example.com',
    phone: '(512) 555-0505',
    project_type: 'laundry',
    budget_range: 'under_5k',
    timeline: 'asap',
    address: '142 Sunflower Ln',
    city: 'Pflugerville',
    state: 'TX',
    zip: '78660',
    notes: 'Laundry room cabinetry, need overhead shelving.',
    status: 'won',
    assigned_to: null,
    source: 'walk_in',
    blueprint_urls: null,
    created_at: '2026-02-10T08:00:00Z',
    updated_at: '2026-03-01T12:00:00Z',
  },
  {
    id: 'lead-6',
    full_name: 'Robert Klein',
    email: 'r.klein@example.com',
    phone: null,
    project_type: 'closet',
    budget_range: '5k_10k',
    timeline: 'planning',
    address: null,
    city: 'Georgetown',
    state: 'TX',
    zip: null,
    notes: 'Walk-in closet system for master bedroom.',
    status: 'lost',
    assigned_to: null,
    source: 'website',
    blueprint_urls: null,
    created_at: '2026-02-15T15:00:00Z',
    updated_at: '2026-02-28T10:00:00Z',
  },
  {
    id: 'lead-7',
    full_name: 'Lisa Nakamura',
    email: 'lisa.n@example.com',
    phone: '(512) 555-0707',
    project_type: 'kitchen',
    budget_range: '20k_50k',
    timeline: '1_3_months',
    address: '88 Creekside Dr',
    city: 'Austin',
    state: 'TX',
    zip: '78745',
    notes: 'Open-concept kitchen island addition.',
    status: 'new',
    assigned_to: null,
    source: 'website',
    blueprint_urls: null,
    created_at: '2026-03-10T08:30:00Z',
    updated_at: '2026-03-10T08:30:00Z',
  },
  {
    id: 'lead-8',
    full_name: 'Carlos Mendez',
    email: 'carlos.m@example.com',
    phone: '(737) 555-0808',
    project_type: 'kitchen',
    budget_range: '10k_20k',
    timeline: '3_6_months',
    address: '2210 Oak Hills Rd',
    city: 'Austin',
    state: 'TX',
    zip: '78749',
    notes: 'Wants flat-panel modern style, gray finish.',
    status: 'contacted',
    assigned_to: null,
    source: 'referral',
    blueprint_urls: null,
    created_at: '2026-03-07T11:00:00Z',
    updated_at: '2026-03-09T14:00:00Z',
  },
];

const MOCK_CATALOG: CabinetItem[] = [
  { id: 'cat-1', sku: 'BC-30-S', name: 'Base Cabinet 30"', category: 'base', style: 'shaker', material: 'Maple', width_in: 30, height_in: 34.5, depth_in: 24, unit_price: 285, is_active: true, description: 'Standard base cabinet with soft-close hinges', image_url: null, created_at: '2026-01-01T00:00:00Z' },
  { id: 'cat-2', sku: 'BC-36-S', name: 'Base Cabinet 36"', category: 'base', style: 'shaker', material: 'Maple', width_in: 36, height_in: 34.5, depth_in: 24, unit_price: 325, is_active: true, description: 'Standard base cabinet with soft-close hinges', image_url: null, created_at: '2026-01-01T00:00:00Z' },
  { id: 'cat-3', sku: 'WC-30-S', name: 'Wall Cabinet 30×30"', category: 'wall', style: 'shaker', material: 'Maple', width_in: 30, height_in: 30, depth_in: 12, unit_price: 195, is_active: true, description: 'Wall-mount cabinet, adjustable shelf', image_url: null, created_at: '2026-01-01T00:00:00Z' },
  { id: 'cat-4', sku: 'WC-36-S', name: 'Wall Cabinet 36×30"', category: 'wall', style: 'shaker', material: 'Maple', width_in: 36, height_in: 30, depth_in: 12, unit_price: 225, is_active: true, description: 'Wall-mount cabinet, adjustable shelf', image_url: null, created_at: '2026-01-01T00:00:00Z' },
  { id: 'cat-5', sku: 'TC-84-S', name: 'Tall Pantry 84"', category: 'tall', style: 'shaker', material: 'Maple', width_in: 18, height_in: 84, depth_in: 24, unit_price: 485, is_active: true, description: 'Full-height pantry with adjustable shelves', image_url: null, created_at: '2026-01-01T00:00:00Z' },
  { id: 'cat-6', sku: 'BC-30-F', name: 'Base Cabinet 30" Flat', category: 'base', style: 'flat_panel', material: 'MDF', width_in: 30, height_in: 34.5, depth_in: 24, unit_price: 245, is_active: true, description: 'Modern flat-panel base cabinet', image_url: null, created_at: '2026-01-01T00:00:00Z' },
  { id: 'cat-7', sku: 'ISL-72', name: 'Island Base 72"', category: 'island', style: 'shaker', material: 'Maple', width_in: 72, height_in: 34.5, depth_in: 36, unit_price: 895, is_active: true, description: 'Kitchen island base cabinet unit', image_url: null, created_at: '2026-01-01T00:00:00Z' },
  { id: 'cat-8', sku: 'DRAWER-24', name: '3-Drawer Base 24"', category: 'base', style: 'shaker', material: 'Maple', width_in: 24, height_in: 34.5, depth_in: 24, unit_price: 365, is_active: true, description: 'Three-drawer base cabinet with soft-close', image_url: null, created_at: '2026-01-01T00:00:00Z' },
];

let MOCK_QUOTES: Quote[] = [
  {
    id: 'quote-1',
    quote_number: 'Q-2026-0001',
    lead_id: 'lead-4',
    created_by: null,
    status: 'sent',
    subtotal: 3275,
    discount_pct: 5,
    tax_pct: 8.25,
    total: 3193.94,
    notes: 'Quote includes delivery and installation labor.',
    terms: 'Net 30. 50% deposit required to begin.',
    valid_until: '2026-04-08',
    sent_at: '2026-03-09T10:00:00Z',
    created_at: '2026-03-08T10:00:00Z',
    updated_at: '2026-03-09T10:00:00Z',
  },
];

let MOCK_ITEMS: QuoteItem[] = [
  { id: 'item-1', quote_id: 'quote-1', catalog_item_id: 'cat-1', sku: 'BC-30-S', name: 'Base Cabinet 30"', description: 'Shaker Maple', width_in: 30, height_in: 34.5, depth_in: 24, finish_color: 'White', door_style: 'Shaker', quantity: 4, unit_price: 285, line_total: 1140, sort_order: 0 },
  { id: 'item-2', quote_id: 'quote-1', catalog_item_id: 'cat-3', sku: 'WC-30-S', name: 'Wall Cabinet 30×30"', description: 'Shaker Maple', width_in: 30, height_in: 30, depth_in: 12, finish_color: 'White', door_style: 'Shaker', quantity: 5, unit_price: 195, line_total: 975, sort_order: 1 },
  { id: 'item-3', quote_id: 'quote-1', catalog_item_id: 'cat-7', sku: 'ISL-72', name: 'Island Base 72"', description: 'Shaker Maple', width_in: 72, height_in: 34.5, depth_in: 36, finish_color: 'Navy', door_style: 'Shaker', quantity: 1, unit_price: 895, line_total: 895, sort_order: 2 },
  { id: 'item-4', quote_id: 'quote-1', catalog_item_id: 'cat-5', sku: 'TC-84-S', name: 'Tall Pantry 84"', description: 'Shaker Maple', width_in: 18, height_in: 84, depth_in: 24, finish_color: 'White', door_style: 'Shaker', quantity: 1, unit_price: 485, line_total: 485, sort_order: 3 },
];

let quoteSeq = 2;
function nextQuoteNumber(): string {
  const year = new Date().getFullYear();
  return `Q-${year}-${String(quoteSeq++).padStart(4, '0')}`;
}

function uuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export class MockAdapter implements CRMAdapter {
  async getLeads(filter?: LeadFilter): Promise<Lead[]> {
    let results = [...MOCK_LEADS];
    if (filter?.status) results = results.filter((l) => l.status === filter.status);
    if (filter?.project_type) results = results.filter((l) => l.project_type === filter.project_type);
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      results = results.filter(
        (l) =>
          l.full_name.toLowerCase().includes(q) ||
          l.email.toLowerCase().includes(q) ||
          (l.city?.toLowerCase().includes(q) ?? false)
      );
    }
    return results.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  async getLeadById(id: string): Promise<Lead | null> {
    return MOCK_LEADS.find((l) => l.id === id) ?? null;
  }

  async createLead(input: CreateLeadInput): Promise<Lead> {
    const lead: Lead = {
      id: uuid(),
      full_name: input.full_name,
      email: input.email,
      phone: input.phone ?? null,
      project_type: input.project_type,
      budget_range: input.budget_range ?? null,
      timeline: input.timeline ?? null,
      address: input.address ?? null,
      city: input.city ?? null,
      state: input.state ?? null,
      zip: input.zip ?? null,
      notes: input.notes ?? null,
      status: 'new',
      assigned_to: null,
      source: input.source ?? 'website',
      blueprint_urls: input.blueprint_urls?.length ? input.blueprint_urls : null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    MOCK_LEADS.unshift(lead);
    return lead;
  }

  async updateLead(id: string, updates: Partial<Lead>): Promise<Lead> {
    const idx = MOCK_LEADS.findIndex((l) => l.id === id);
    if (idx === -1) throw new Error('Lead not found');
    MOCK_LEADS[idx] = { ...MOCK_LEADS[idx], ...updates, updated_at: new Date().toISOString() };
    return MOCK_LEADS[idx];
  }

  async getQuotes(leadId?: string): Promise<Quote[]> {
    let results = MOCK_QUOTES.map((q) => ({
      ...q,
      lead: MOCK_LEADS.find((l) => l.id === q.lead_id),
    }));
    if (leadId) results = results.filter((q) => q.lead_id === leadId);
    return results.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  async getQuoteById(id: string): Promise<Quote | null> {
    const quote = MOCK_QUOTES.find((q) => q.id === id);
    if (!quote) return null;
    return {
      ...quote,
      lead: MOCK_LEADS.find((l) => l.id === quote.lead_id),
      items: MOCK_ITEMS.filter((i) => i.quote_id === id).sort((a, b) => a.sort_order - b.sort_order),
    };
  }

  async createQuote(leadId: string, createdBy?: string): Promise<Quote> {
    const quote: Quote = {
      id: uuid(),
      quote_number: nextQuoteNumber(),
      lead_id: leadId,
      created_by: createdBy ?? null,
      status: 'draft',
      subtotal: 0,
      discount_pct: 0,
      tax_pct: 8.25,
      total: 0,
      notes: null,
      terms: 'Net 30. 50% deposit required to begin work.',
      valid_until: null,
      sent_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    MOCK_QUOTES.unshift(quote);
    return quote;
  }

  async updateQuote(id: string, updates: Partial<Quote>): Promise<Quote> {
    const idx = MOCK_QUOTES.findIndex((q) => q.id === id);
    if (idx === -1) throw new Error('Quote not found');
    MOCK_QUOTES[idx] = { ...MOCK_QUOTES[idx], ...updates, updated_at: new Date().toISOString() };
    if ('discount_pct' in updates || 'tax_pct' in updates) {
      await this._recalcQuoteTotals(id);
    }
    return MOCK_QUOTES[idx];
  }

  async getQuoteItems(quoteId: string): Promise<QuoteItem[]> {
    return MOCK_ITEMS.filter((i) => i.quote_id === quoteId).sort((a, b) => a.sort_order - b.sort_order);
  }

  async addQuoteItem(quoteId: string, item: Omit<QuoteItem, 'id' | 'quote_id' | 'line_total'>): Promise<QuoteItem> {
    const newItem: QuoteItem = {
      ...item,
      id: uuid(),
      quote_id: quoteId,
      line_total: item.quantity * item.unit_price,
    };
    MOCK_ITEMS.push(newItem);
    await this._recalcQuoteTotals(quoteId);
    return newItem;
  }

  async updateQuoteItem(itemId: string, updates: Partial<QuoteItem>): Promise<QuoteItem> {
    const idx = MOCK_ITEMS.findIndex((i) => i.id === itemId);
    if (idx === -1) throw new Error('Item not found');
    MOCK_ITEMS[idx] = {
      ...MOCK_ITEMS[idx],
      ...updates,
      line_total: (updates.quantity ?? MOCK_ITEMS[idx].quantity) * (updates.unit_price ?? MOCK_ITEMS[idx].unit_price),
    };
    await this._recalcQuoteTotals(MOCK_ITEMS[idx].quote_id);
    return MOCK_ITEMS[idx];
  }

  async deleteQuoteItem(itemId: string): Promise<void> {
    const item = MOCK_ITEMS.find((i) => i.id === itemId);
    MOCK_ITEMS = MOCK_ITEMS.filter((i) => i.id !== itemId);
    if (item) await this._recalcQuoteTotals(item.quote_id);
  }

  async getCatalogItems(activeOnly = true): Promise<CabinetItem[]> {
    return activeOnly ? MOCK_CATALOG.filter((c) => c.is_active) : MOCK_CATALOG;
  }

  private async _recalcQuoteTotals(quoteId: string): Promise<void> {
    const items = MOCK_ITEMS.filter((i) => i.quote_id === quoteId);
    const quote = MOCK_QUOTES.find((q) => q.id === quoteId);
    if (!quote) return;
    const subtotal = items.reduce((s, i) => s + i.line_total, 0);
    const discounted = subtotal * (1 - quote.discount_pct / 100);
    const total = discounted * (1 + quote.tax_pct / 100);
    await this.updateQuote(quoteId, { subtotal, total });
  }
}
