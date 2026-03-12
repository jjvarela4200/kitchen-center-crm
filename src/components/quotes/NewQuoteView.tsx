'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useCreateQuote } from '@/hooks/useQuotes';
import { Spinner } from '@/components/ui/Spinner';

export function NewQuoteView({ leadId }: { leadId?: string }) {
  const router = useRouter();
  const createQuote = useCreateQuote();
  const called = useRef(false);

  useEffect(() => {
    if (called.current) return;
    called.current = true;
    if (!leadId) {
      router.replace('/leads');
      return;
    }
    createQuote.mutate(
      { leadId },
      {
        onSuccess: (quote) => router.replace(`/quotes/${quote.id}`),
        onError: () => router.replace('/leads'),
      }
    );
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <Spinner />
      <p className="text-sm text-gray-500">Creating quote…</p>
    </div>
  );
}
