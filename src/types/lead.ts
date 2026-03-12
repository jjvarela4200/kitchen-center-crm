export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'quoted' | 'won' | 'lost';
export type ProjectType = 'kitchen' | 'bathroom' | 'laundry' | 'closet' | 'other';
export type BudgetRange = 'under_5k' | '5k_10k' | '10k_20k' | '20k_50k' | 'over_50k';
export type Timeline = 'asap' | '1_3_months' | '3_6_months' | '6_plus_months' | 'planning';
export type LeadSource = 'website' | 'referral' | 'walk_in' | 'social' | 'meta_ads' | 'google_ads' | 'other';

export interface Lead {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  project_type: ProjectType;
  budget_range: BudgetRange | null;
  timeline: Timeline | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  notes: string | null;
  status: LeadStatus;
  assigned_to: string | null;
  source: LeadSource;
  blueprint_urls: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface LeadFilter {
  status?: LeadStatus;
  project_type?: ProjectType;
  search?: string;
}

export interface CreateLeadInput {
  full_name: string;
  email: string;
  phone?: string;
  project_type: ProjectType;
  budget_range?: BudgetRange;
  timeline?: Timeline;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  notes?: string;
  source?: LeadSource;
  blueprint_urls?: string[];
}

export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  website: 'Website',
  referral: 'Referral',
  walk_in: 'Walk-in',
  social: 'Social Media',
  meta_ads: 'Meta Ads',
  google_ads: 'Google Ads',
  other: 'Other',
};

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  qualified: 'Qualified',
  quoted: 'Quoted',
  won: 'Won',
  lost: 'Lost',
};

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  kitchen: 'Kitchen',
  bathroom: 'Bathroom',
  laundry: 'Laundry Room',
  closet: 'Closet',
  other: 'Other',
};

export const BUDGET_RANGE_LABELS: Record<BudgetRange, string> = {
  under_5k: 'Under $5,000',
  '5k_10k': '$5,000 – $10,000',
  '10k_20k': '$10,000 – $20,000',
  '20k_50k': '$20,000 – $50,000',
  over_50k: 'Over $50,000',
};

export const TIMELINE_LABELS: Record<Timeline, string> = {
  asap: 'As soon as possible',
  '1_3_months': '1 – 3 months',
  '3_6_months': '3 – 6 months',
  '6_plus_months': '6+ months',
  planning: 'Just planning',
};
