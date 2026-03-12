import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { QuoteItem } from '@/types/quote';

export function useAddQuoteItem(quoteId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (item: Omit<QuoteItem, 'id' | 'quote_id' | 'line_total'>) => {
      const res = await fetch(`/api/quotes/${quoteId}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      if (!res.ok) throw new Error('Failed to add item');
      return (await res.json()).item as QuoteItem;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quote', quoteId] }),
  });
}

export function useUpdateQuoteItem(quoteId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ itemId, updates }: { itemId: string; updates: Partial<QuoteItem> }) => {
      const res = await fetch(`/api/quotes/${quoteId}/items/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error('Failed to update item');
      return (await res.json()).item as QuoteItem;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quote', quoteId] }),
  });
}

export function useDeleteQuoteItem(quoteId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemId: string) => {
      const res = await fetch(`/api/quotes/${quoteId}/items/${itemId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete item');
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quote', quoteId] }),
  });
}
