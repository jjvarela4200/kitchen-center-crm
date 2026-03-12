'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { useCatalog } from '@/hooks/useCatalog';
import { formatCurrency } from '@/lib/utils';
import { CABINET_CATEGORY_LABELS } from '@/types/catalog';
import type { CabinetItem, CabinetCategory } from '@/types/catalog';
import type { QuoteItem } from '@/types/quote';
import { cn } from '@/lib/utils';

interface AddCatalogItemModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (item: Omit<QuoteItem, 'id' | 'quote_id' | 'line_total'>) => void;
}

export function AddCatalogItemModal({ open, onClose, onAdd }: AddCatalogItemModalProps) {
  const { data: catalog, isLoading } = useCatalog();
  const [selectedCategory, setSelectedCategory] = useState<CabinetCategory | 'all'>('all');
  const [search, setSearch] = useState('');

  const categories = catalog
    ? Array.from(new Set(catalog.map((c) => c.category))) as CabinetCategory[]
    : [];

  const filtered = catalog?.filter(
    (c) =>
      (selectedCategory === 'all' || c.category === selectedCategory) &&
      (!search || c.name.toLowerCase().includes(search.toLowerCase()) || c.sku.toLowerCase().includes(search.toLowerCase()))
  );

  function handleSelect(item: CabinetItem) {
    const sortOrder = 0;
    onAdd({
      catalog_item_id: item.id,
      sku: item.sku,
      name: item.name,
      description: item.description,
      width_in: item.width_in,
      height_in: item.height_in,
      depth_in: item.depth_in,
      finish_color: null,
      door_style: item.style ?? null,
      quantity: 1,
      unit_price: item.unit_price,
      sort_order: sortOrder,
    });
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Add from Catalog" className="max-w-2xl">
      <div className="p-4 space-y-4">
        {/* Search + Category filter */}
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="search"
            placeholder="Search cabinets…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex gap-1 flex-wrap">
            <button
              onClick={() => setSelectedCategory('all')}
              className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                selectedCategory === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                  selectedCategory === cat ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                {CABINET_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>

        {/* Catalog list */}
        {isLoading ? (
          <div className="flex justify-center py-8"><Spinner /></div>
        ) : (
          <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto rounded-lg border border-gray-200">
            {filtered?.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSelect(item)}
                className="w-full flex items-center justify-between gap-4 px-4 py-3 hover:bg-blue-50 text-left transition-colors"
              >
                <div>
                  <div className="text-sm font-medium text-gray-900">{item.name}</div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {item.sku} · {item.style ?? ''} {item.material ?? ''}
                    {item.width_in && ` · ${item.width_in}"W × ${item.height_in}"H × ${item.depth_in}"D`}
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-900 flex-shrink-0">
                  {formatCurrency(item.unit_price)}
                </span>
              </button>
            ))}
            {filtered?.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-8">No items found.</p>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
