// SupabaseAdapter — swap in by setting CRM_PROVIDER=supabase in .env.local
// Requires NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (or SUPABASE_SERVICE_ROLE_KEY for server)
import type { CRMAdapter } from './adapter';
import type { Lead, LeadFilter, CreateLeadInput } from '@/types/lead';
import type { Quote, QuoteItem } from '@/types/quote';
import type { CabinetItem } from '@/types/catalog';
import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export class SupabaseAdapter implements CRMAdapter {
  async getLeads(filter?: LeadFilter): Promise<Lead[]> {
    const sb = getSupabase();
    let query = sb.from('leads').select('*').order('created_at', { ascending: false });
    if (filter?.status) query = query.eq('status', filter.status);
    if (filter?.project_type) query = query.eq('project_type', filter.project_type);
    if (filter?.search) query = query.or(`full_name.ilike.%${filter.search}%,email.ilike.%${filter.search}%,city.ilike.%${filter.search}%`);
    const { data, error } = await query;
    if (error) throw error;
    return data as Lead[];
  }

  async getLeadById(id: string): Promise<Lead | null> {
    const { data } = await getSupabase().from('leads').select('*').eq('id', id).single();
    return data as Lead | null;
  }

  async createLead(input: CreateLeadInput): Promise<Lead> {
    const { data, error } = await getSupabase().from('leads').insert(input).select().single();
    if (error) throw error;
    return data as Lead;
  }

  async updateLead(id: string, updates: Partial<Lead>): Promise<Lead> {
    const { data, error } = await getSupabase().from('leads').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data as Lead;
  }

  async getQuotes(leadId?: string): Promise<Quote[]> {
    const sb = getSupabase();
    let query = sb.from('quotes').select('*, lead:leads(*)').order('created_at', { ascending: false });
    if (leadId) query = query.eq('lead_id', leadId);
    const { data, error } = await query;
    if (error) throw error;
    return data as unknown as Quote[];
  }

  async getQuoteById(id: string): Promise<Quote | null> {
    const { data } = await getSupabase()
      .from('quotes')
      .select('*, lead:leads(*), items:quote_items(*)')
      .eq('id', id)
      .order('sort_order', { foreignTable: 'quote_items' })
      .single();
    return data as unknown as Quote | null;
  }

  async createQuote(leadId: string, createdBy?: string): Promise<Quote> {
    const { data, error } = await getSupabase()
      .from('quotes')
      .insert({ lead_id: leadId, created_by: createdBy ?? null })
      .select()
      .single();
    if (error) throw error;
    return data as Quote;
  }

  async updateQuote(id: string, updates: Partial<Quote>): Promise<Quote> {
    const { data, error } = await getSupabase().from('quotes').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data as Quote;
  }

  async getQuoteItems(quoteId: string): Promise<QuoteItem[]> {
    const { data, error } = await getSupabase()
      .from('quote_items')
      .select('*')
      .eq('quote_id', quoteId)
      .order('sort_order');
    if (error) throw error;
    return data as QuoteItem[];
  }

  async addQuoteItem(quoteId: string, item: Omit<QuoteItem, 'id' | 'quote_id' | 'line_total'>): Promise<QuoteItem> {
    const { data, error } = await getSupabase()
      .from('quote_items')
      .insert({ ...item, quote_id: quoteId })
      .select()
      .single();
    if (error) throw error;
    return data as QuoteItem;
  }

  async updateQuoteItem(itemId: string, updates: Partial<QuoteItem>): Promise<QuoteItem> {
    const { data, error } = await getSupabase().from('quote_items').update(updates).eq('id', itemId).select().single();
    if (error) throw error;
    return data as QuoteItem;
  }

  async deleteQuoteItem(itemId: string): Promise<void> {
    const { error } = await getSupabase().from('quote_items').delete().eq('id', itemId);
    if (error) throw error;
  }

  async getCatalogItems(activeOnly = true): Promise<CabinetItem[]> {
    let query = getSupabase().from('cabinet_catalog').select('*').order('category').order('name');
    if (activeOnly) query = query.eq('is_active', true);
    const { data, error } = await query;
    if (error) throw error;
    return data as CabinetItem[];
  }
}
