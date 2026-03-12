import type { Lead, LeadFilter, CreateLeadInput } from '@/types/lead';
import type { Quote, QuoteItem } from '@/types/quote';
import type { CabinetItem } from '@/types/catalog';

export interface CRMAdapter {
  // Leads
  getLeads(filter?: LeadFilter): Promise<Lead[]>;
  getLeadById(id: string): Promise<Lead | null>;
  createLead(input: CreateLeadInput): Promise<Lead>;
  updateLead(id: string, updates: Partial<Lead>): Promise<Lead>;

  // Quotes
  getQuotes(leadId?: string): Promise<Quote[]>;
  getQuoteById(id: string): Promise<Quote | null>;
  createQuote(leadId: string, createdBy?: string): Promise<Quote>;
  updateQuote(id: string, updates: Partial<Quote>): Promise<Quote>;

  // Quote Items
  getQuoteItems(quoteId: string): Promise<QuoteItem[]>;
  addQuoteItem(quoteId: string, item: Omit<QuoteItem, 'id' | 'quote_id' | 'line_total'>): Promise<QuoteItem>;
  updateQuoteItem(itemId: string, updates: Partial<QuoteItem>): Promise<QuoteItem>;
  deleteQuoteItem(itemId: string): Promise<void>;

  // Catalog
  getCatalogItems(activeOnly?: boolean): Promise<CabinetItem[]>;
}
