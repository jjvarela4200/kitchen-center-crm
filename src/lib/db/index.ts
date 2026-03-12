import type { CRMAdapter } from './adapter';
import { MockAdapter } from './mock';

export function getAdapter(): CRMAdapter {
  const provider = process.env.CRM_PROVIDER ?? 'mock';
  if (provider === 'supabase') {
    // Dynamically import to avoid loading Supabase when using mock
    const { SupabaseAdapter } = require('./supabase');
    return new SupabaseAdapter();
  }
  return new MockAdapter();
}
