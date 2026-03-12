import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Lead, LeadFilter, CreateLeadInput } from '@/types/lead';

async function fetchLeads(filter?: LeadFilter): Promise<Lead[]> {
  const params = new URLSearchParams();
  if (filter?.status) params.set('status', filter.status);
  if (filter?.project_type) params.set('project_type', filter.project_type);
  if (filter?.search) params.set('search', filter.search);
  const res = await fetch(`/api/leads?${params}`);
  if (!res.ok) throw new Error('Failed to fetch leads');
  const data = await res.json();
  return data.leads;
}

async function fetchLead(id: string): Promise<{ lead: Lead; quotes: import('@/types/quote').Quote[] }> {
  const res = await fetch(`/api/leads/${id}`);
  if (!res.ok) throw new Error('Failed to fetch lead');
  return res.json();
}

export function useLeads(filter?: LeadFilter) {
  return useQuery({
    queryKey: ['leads', filter],
    queryFn: () => fetchLeads(filter),
  });
}

export function useLead(id: string) {
  return useQuery({
    queryKey: ['lead', id],
    queryFn: () => fetchLead(id),
    enabled: !!id,
  });
}

export function useUpdateLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Lead> }) => {
      const res = await fetch(`/api/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error('Failed to update lead');
      const data = await res.json();
      return data.lead as Lead;
    },
    onSuccess: (lead) => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['lead', lead.id] });
    },
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateLeadInput) => {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error('Failed to create lead');
      const data = await res.json();
      return data.lead as Lead;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['leads'] }),
  });
}
