'use client';

import type { LeadStatus } from '@/types/lead';
import { LEAD_STATUS_LABELS } from '@/types/lead';

const STATUSES: (LeadStatus | 'all')[] = ['all', 'new', 'contacted', 'qualified', 'quoted', 'won', 'lost'];

interface LeadPipelineFilterProps {
  value: LeadStatus | 'all';
  onChange: (status: LeadStatus | 'all') => void;
  counts?: Partial<Record<LeadStatus | 'all', number>>;
}

export function LeadPipelineFilter({ value, onChange, counts }: LeadPipelineFilterProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as LeadStatus | 'all')}
      className="w-full sm:w-48 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      {STATUSES.map((status) => (
        <option key={status} value={status}>
          {status === 'all' ? 'All' : LEAD_STATUS_LABELS[status]}
          {counts?.[status] !== undefined ? ` (${counts[status]})` : ''}
        </option>
      ))}
    </select>
  );
}
