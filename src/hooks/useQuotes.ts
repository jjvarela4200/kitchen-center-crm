import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Quote } from '@/types/quote';

async function fetchQuotes(leadId?: string): Promise<Quote[]> {
  const url = leadId ? `/api/quotes?leadId=${leadId}` : '/api/quotes';
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch quotes');
  const data = await res.json();
  return data.quotes;
}

async function fetchQuote(id: string): Promise<Quote> {
  const res = await fetch(`/api/quotes/${id}`);
  if (!res.ok) throw new Error('Failed to fetch quote');
  const data = await res.json();
  return data.quote;
}

export function useQuotes(leadId?: string) {
  return useQuery({
    queryKey: ['quotes', leadId],
    queryFn: () => fetchQuotes(leadId),
  });
}

export function useQuote(id: string) {
  return useQuery({
    queryKey: ['quote', id],
    queryFn: () => fetchQuote(id),
    enabled: !!id,
  });
}

export function useCreateQuote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ leadId }: { leadId: string }) => {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId }),
      });
      if (!res.ok) throw new Error('Failed to create quote');
      const data = await res.json();
      return data.quote as Quote;
    },
    onSuccess: (quote) => {
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
      queryClient.invalidateQueries({ queryKey: ['lead', quote.lead_id] });
    },
  });
}

export function useUpdateQuote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Quote> }) => {
      const res = await fetch(`/api/quotes/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error('Failed to update quote');
      const data = await res.json();
      return data.quote as Quote;
    },
    onSuccess: (quote) => {
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
      queryClient.invalidateQueries({ queryKey: ['quote', quote.id] });
    },
  });
}

export function useSendQuote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (quoteId: string) => {
      const res = await fetch(`/api/quotes/${quoteId}/send`, { method: 'POST' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error((data as { error?: string }).error ?? 'Failed to send quote');
      }
    },
    onSuccess: (_data, quoteId) => {
      queryClient.invalidateQueries({ queryKey: ['quote', quoteId] });
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
    },
  });
}
