'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { LeadStatusBadge } from './LeadStatusBadge';
import { LeadPipelineFilter } from './LeadPipelineFilter';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { useLeads } from '@/hooks/useLeads';
import { timeAgo, formatDate } from '@/lib/utils';
import { PROJECT_TYPE_LABELS } from '@/types/lead';
import type { LeadStatus } from '@/types/lead';
import { Users } from 'lucide-react';

export function LeadTable() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'all'>('all');
  const [search, setSearch] = useState('');

  const { data: leads, isLoading } = useLeads({
    status: statusFilter === 'all' ? undefined : statusFilter,
    search: search || undefined,
  });

  const counts = leads
    ? leads.reduce(
        (acc, l) => {
          acc.all = (acc.all ?? 0) + 1;
          acc[l.status] = (acc[l.status] ?? 0) + 1;
          return acc;
        },
        {} as Partial<Record<LeadStatus | 'all', number>>
      )
    : undefined;

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="space-y-3">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="search"
            placeholder="Search name, email, city…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <LeadPipelineFilter value={statusFilter} onChange={setStatusFilter} counts={counts} />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Spinner />
          </div>
        ) : !leads?.length ? (
          <EmptyState
            icon={Users}
            title="No leads found"
            description={
              statusFilter !== 'all' || search
                ? 'Try adjusting your filters.'
                : 'Leads will appear here once customers submit the intake form.'
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Name</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 hidden sm:table-cell">Project</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 hidden md:table-cell">Location</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 hidden lg:table-cell">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {leads.map((lead) => (
                  <tr
                    key={lead.id}
                    onClick={() => router.push(`/leads/${lead.id}`)}
                    className="hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{lead.full_name}</div>
                      <div className="text-xs text-gray-500">{lead.email}</div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell text-gray-700">
                      {PROJECT_TYPE_LABELS[lead.project_type]}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-gray-500">
                      {lead.city && lead.state ? `${lead.city}, ${lead.state}` : lead.city ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      <LeadStatusBadge status={lead.status} />
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-gray-500">
                      <span title={formatDate(lead.created_at)}>{timeAgo(lead.created_at)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
