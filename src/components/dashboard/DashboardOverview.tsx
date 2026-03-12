'use client';

import { useLeads } from '@/hooks/useLeads';
import { useQuotes } from '@/hooks/useQuotes';
import { Card, CardBody } from '@/components/ui/Card';
import { LeadStatusBadge } from '@/components/leads/LeadStatusBadge';
import { QuoteStatusBadge } from '@/components/quotes/QuoteStatusBadge';
import { Spinner } from '@/components/ui/Spinner';
import { formatCurrency, timeAgo } from '@/lib/utils';
import { Users, FileText, DollarSign, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { LeadStatus } from '@/types/lead';

const PIPELINE: LeadStatus[] = ['new', 'contacted', 'qualified', 'quoted', 'won', 'lost'];

export function DashboardOverview() {
  const router = useRouter();
  const { data: leads, isLoading: leadsLoading } = useLeads();
  const { data: quotes, isLoading: quotesLoading } = useQuotes();

  if (leadsLoading || quotesLoading) {
    return <div className="flex justify-center py-16"><Spinner /></div>;
  }

  const totalLeads = leads?.length ?? 0;
  const openLeads = leads?.filter((l) => !['won', 'lost'].includes(l.status)).length ?? 0;
  const wonLeads = leads?.filter((l) => l.status === 'won').length ?? 0;
  const totalQuoteValue = quotes?.reduce((s, q) => s + q.total, 0) ?? 0;
  const acceptedValue = quotes?.filter((q) => q.status === 'accepted').reduce((s, q) => s + q.total, 0) ?? 0;

  const pipelineCounts = PIPELINE.reduce(
    (acc, s) => {
      acc[s] = leads?.filter((l) => l.status === s).length ?? 0;
      return acc;
    },
    {} as Record<LeadStatus, number>
  );

  const recentLeads = leads?.slice(0, 6) ?? [];
  const recentQuotes = quotes?.slice(0, 5) ?? [];

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Leads" value={totalLeads} sub={`${openLeads} open`} color="blue" />
        <StatCard icon={TrendingUp} label="Won" value={wonLeads} sub={`${totalLeads ? Math.round((wonLeads / totalLeads) * 100) : 0}% close rate`} color="green" />
        <StatCard icon={FileText} label="Total Quotes" value={quotes?.length ?? 0} sub={`${quotes?.filter((q) => q.status === 'sent').length ?? 0} sent`} color="orange" />
        <StatCard icon={DollarSign} label="Quote Value" value={formatCurrency(totalQuoteValue)} sub={`${formatCurrency(acceptedValue)} accepted`} color="purple" />
      </div>

      {/* Pipeline + Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Pipeline */}
        <Card>
          <CardBody>
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Lead Pipeline</h2>
            <div className="space-y-3">
              {PIPELINE.map((status) => {
                const count = pipelineCounts[status];
                const pct = totalLeads ? (count / totalLeads) * 100 : 0;
                return (
                  <div key={status} className="flex items-center gap-3">
                    <div className="w-20 flex-shrink-0">
                      <LeadStatusBadge status={status} />
                    </div>
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-700 w-6 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>

        {/* Recent Leads */}
        <Card>
          <CardBody>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-900">Recent Leads</h2>
              <Link href="/leads" className="text-xs text-blue-600 hover:underline">View all</Link>
            </div>
            <div className="space-y-3">
              {recentLeads.map((lead) => (
                <Link
                  key={lead.id}
                  href={`/leads/${lead.id}`}
                  className="flex items-center justify-between gap-3 hover:bg-gray-50 -mx-2 px-2 py-1.5 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">{lead.full_name}</div>
                    <div className="text-xs text-gray-500">{timeAgo(lead.created_at)}</div>
                  </div>
                  <LeadStatusBadge status={lead.status} />
                </Link>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Recent Quotes */}
      {recentQuotes.length > 0 && (
        <Card>
          <CardBody>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-900">Recent Quotes</h2>
              <Link href="/quotes" className="text-xs text-blue-600 hover:underline">View all</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                    <th className="pb-2 font-medium">Quote #</th>
                    <th className="pb-2 font-medium">Client</th>
                    <th className="pb-2 font-medium text-right">Total</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentQuotes.map((q) => (
                    <tr
                      key={q.id}
                      onClick={() => router.push(`/quotes/${q.id}`)}
                      className="hover:bg-gray-50 cursor-pointer"
                    >
                      <td className="py-2 font-medium text-blue-600">{q.quote_number}</td>
                      <td className="py-2 text-gray-700">{q.lead?.full_name ?? '—'}</td>
                      <td className="py-2 text-right font-medium text-gray-900">{formatCurrency(q.total)}</td>
                      <td className="py-2"><QuoteStatusBadge status={q.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: typeof Users;
  label: string;
  value: string | number;
  sub: string;
  color: 'blue' | 'green' | 'orange' | 'purple';
}) {
  const bg = {
    blue: 'bg-blue-50',
    green: 'bg-green-50',
    orange: 'bg-orange-50',
    purple: 'bg-purple-50',
  }[color];
  const iconColor = {
    blue: 'text-blue-600',
    green: 'text-green-600',
    orange: 'text-orange-600',
    purple: 'text-purple-600',
  }[color];

  return (
    <Card>
      <CardBody className="flex items-start gap-4">
        <div className={`flex-shrink-0 w-10 h-10 rounded-lg ${bg} flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-lg font-bold text-gray-900 mt-0.5 truncate">{value}</p>
          <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
        </div>
      </CardBody>
    </Card>
  );
}
