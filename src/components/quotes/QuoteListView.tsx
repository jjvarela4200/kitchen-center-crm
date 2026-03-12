'use client';

import { useQuotes } from '@/hooks/useQuotes';
import { QuoteCard } from './QuoteCard';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { FileText } from 'lucide-react';

export function QuoteListView() {
  const { data: quotes, isLoading } = useQuotes();

  if (isLoading) {
    return <div className="flex justify-center py-16"><Spinner /></div>;
  }

  if (!quotes?.length) {
    return (
      <EmptyState
        icon={FileText}
        title="No quotes yet"
        description="Open a lead and create the first quote."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {quotes.map((q) => (
        <div key={q.id} className="space-y-1">
          {q.lead && (
            <p className="text-xs text-gray-500 px-1">
              {q.lead.full_name}
            </p>
          )}
          <QuoteCard quote={q} />
        </div>
      ))}
    </div>
  );
}
