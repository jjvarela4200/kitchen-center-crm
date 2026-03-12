'use client';

import { useRouter } from 'next/navigation';
import { useLead } from '@/hooks/useLeads';
import { LeadDetailCard } from './LeadDetailCard';
import { QuoteCard } from '@/components/quotes/QuoteCard';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { ChevronLeft, PlusCircle, FileText } from 'lucide-react';
import Link from 'next/link';

export function LeadDetailView({ leadId }: { leadId: string }) {
  const router = useRouter();
  const { data, isLoading } = useLead(leadId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner />
      </div>
    );
  }

  if (!data?.lead) {
    return (
      <div className="p-6">
        <p className="text-gray-500">Lead not found.</p>
      </div>
    );
  }

  const { lead, quotes } = data;

  return (
    <div className="p-6 space-y-6">
      {/* Back nav */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"
        >
          <ChevronLeft className="w-4 h-4" />
          Leads
        </button>
      </div>

      <LeadDetailCard lead={lead} />

      {/* Quotes section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">Quotes</h2>
          <Link href={`/quotes/new?leadId=${lead.id}`}>
            <Button size="sm">
              <PlusCircle className="w-4 h-4 mr-1.5" />
              New Quote
            </Button>
          </Link>
        </div>

        {!quotes?.length ? (
          <EmptyState
            icon={FileText}
            title="No quotes yet"
            description="Create a quote for this lead."
            action={
              <Link href={`/quotes/new?leadId=${lead.id}`}>
                <Button size="sm" variant="outline">
                  <PlusCircle className="w-4 h-4 mr-1.5" />
                  Create Quote
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {quotes.map((q) => (
              <QuoteCard key={q.id} quote={q} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
