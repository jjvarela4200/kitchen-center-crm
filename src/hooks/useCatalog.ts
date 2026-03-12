import { useQuery } from '@tanstack/react-query';
import type { CabinetItem } from '@/types/catalog';

async function fetchCatalog(): Promise<CabinetItem[]> {
  const res = await fetch('/api/catalog');
  if (!res.ok) throw new Error('Failed to fetch catalog');
  const data = await res.json();
  return data.items;
}

export function useCatalog() {
  return useQuery({
    queryKey: ['catalog'],
    queryFn: fetchCatalog,
    staleTime: 5 * 60 * 1000,
  });
}
