'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, PlusCircle, Package, Send } from 'lucide-react';
import { useQuote, useUpdateQuote, useSendQuote } from '@/hooks/useQuotes';
import { useAddQuoteItem, useUpdateQuoteItem, useDeleteQuoteItem } from '@/hooks/useQuoteItems';
import { QuoteTotals } from './QuoteTotals';
import { QuoteStatusBadge } from './QuoteStatusBadge';
import { QuotePDFButton } from './QuotePDFButton';
import { AddCatalogItemModal } from './AddCatalogItemModal';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { formatCurrency } from '@/lib/utils';
import type { QuoteItem, QuoteStatus } from '@/types/quote';

export function QuoteBuilder({ quoteId }: { quoteId: string }) {
  const router = useRouter();
  const { data: quote, isLoading } = useQuote(quoteId);
  const addItem = useAddQuoteItem(quoteId);
  const updateItem = useUpdateQuoteItem(quoteId);
  const deleteItem = useDeleteQuoteItem(quoteId);
  const updateQuote = useUpdateQuote();
  const sendQuote = useSendQuote();
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [sendState, setSendState] = useState<'idle' | 'confirm' | 'sending' | 'sent' | 'error'>('idle');
  const [sendError, setSendError] = useState<string | null>(null);

  if (isLoading || !quote) {
    return <div className="flex justify-center py-16"><Spinner /></div>;
  }

  const items = quote.items ?? [];

  async function handleAddFromCatalog(item: Omit<QuoteItem, 'id' | 'quote_id' | 'line_total'>) {
    await addItem.mutateAsync({ ...item, sort_order: items.length });
  }

  async function handleAddCustom() {
    await addItem.mutateAsync({
      catalog_item_id: null,
      sku: null,
      name: 'Custom Item',
      description: null,
      width_in: null,
      height_in: null,
      depth_in: null,
      finish_color: null,
      door_style: null,
      quantity: 1,
      unit_price: 0,
      sort_order: items.length,
    });
  }

  async function handleItemChange(itemId: string, field: keyof QuoteItem, value: string | number) {
    const updates: Partial<QuoteItem> = { [field]: value };
    if (field === 'quantity' || field === 'unit_price') {
      const item = items.find((i) => i.id === itemId)!;
      const qty = field === 'quantity' ? Number(value) : item.quantity;
      const price = field === 'unit_price' ? Number(value) : item.unit_price;
      updates.line_total = qty * price;
    }
    await updateItem.mutateAsync({ itemId, updates });
  }

  async function handleStatusChange(e: React.ChangeEvent<HTMLSelectElement>) {
    await updateQuote.mutateAsync({ id: quoteId, updates: { status: e.target.value as QuoteStatus } });
  }

  async function handleSend() {
    if (sendState === 'confirm') {
      setSendState('sending');
      setSendError(null);
      try {
        await sendQuote.mutateAsync(quoteId);
        setSendState('sent');
      } catch (err) {
        setSendError(err instanceof Error ? err.message : 'Failed to send');
        setSendState('error');
      }
    } else {
      setSendState('confirm');
    }
  }

  async function handleDiscountChange(e: React.ChangeEvent<HTMLInputElement>) {
    await updateQuote.mutateAsync({ id: quoteId, updates: { discount_pct: Number(e.target.value) } });
  }

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-gray-900">{quote.quote_number}</h1>
          <QuoteStatusBadge status={quote.status} />
        </div>
        <div className="flex items-center gap-2">
          <Select value={quote.status} onChange={handleStatusChange} className="text-sm py-1.5">
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="accepted">Accepted</option>
            <option value="declined">Declined</option>
            <option value="expired">Expired</option>
          </Select>
          <QuotePDFButton quoteId={quoteId} quoteNumber={quote.quote_number} />
          {sendState === 'confirm' ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Send to {quote.lead?.email}?</span>
              <Button size="sm" onClick={handleSend} disabled={sendQuote.isPending}>
                Confirm
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setSendState('idle')}>
                Cancel
              </Button>
            </div>
          ) : sendState === 'sent' ? (
            <span className="text-sm text-green-600 font-medium">Sent ✓</span>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={handleSend}
              disabled={sendState === 'sending'}
            >
              <Send className="w-4 h-4 mr-1.5" />
              {sendState === 'sending' ? 'Sending…' : 'Send to Client'}
            </Button>
          )}
          {sendState === 'error' && sendError && (
            <span className="text-sm text-red-600">{sendError}</span>
          )}
        </div>
      </div>

      {/* Client info */}
      {quote.lead && (
        <div className="bg-blue-50 rounded-xl p-4 text-sm text-gray-700">
          <span className="font-medium">{quote.lead.full_name}</span>
          {' · '}
          <a href={`mailto:${quote.lead.email}`} className="text-blue-600 hover:underline">
            {quote.lead.email}
          </a>
          {quote.lead.phone && ` · ${quote.lead.phone}`}
          {quote.lead.city && ` · ${quote.lead.city}, ${quote.lead.state}`}
        </div>
      )}

      {/* Line items */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-gray-500">
                <th className="text-left px-4 py-3 font-medium">Item</th>
                <th className="text-left px-4 py-3 font-medium hidden md:table-cell">Dimensions</th>
                <th className="text-right px-4 py-3 font-medium">Qty</th>
                <th className="text-right px-4 py-3 font-medium">Unit Price</th>
                <th className="text-right px-4 py-3 font-medium">Total</th>
                <th className="px-3 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((item) => (
                <QuoteLineItemRow
                  key={item.id}
                  item={item}
                  onChange={handleItemChange}
                  onDelete={() => deleteItem.mutate(item.id)}
                />
              ))}
            </tbody>
          </table>
          {items.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-8">
              No items yet. Add cabinets from the catalog or a custom line item.
            </p>
          )}
        </div>

        {/* Add item actions */}
        <div className="px-4 py-3 border-t border-gray-100 flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setCatalogOpen(true)}>
            <Package className="w-4 h-4 mr-1.5" />
            Add from Catalog
          </Button>
          <Button variant="ghost" size="sm" onClick={handleAddCustom}>
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Custom Item
          </Button>
        </div>
      </div>

      {/* Totals + Discount */}
      <div className="flex flex-col sm:flex-row gap-6 items-start justify-between">
        <div className="flex items-center gap-3">
          <label className="text-sm text-gray-700">Discount</label>
          <div className="relative w-24">
            <input
              type="number"
              min={0}
              max={100}
              step={0.5}
              defaultValue={quote.discount_pct}
              onBlur={handleDiscountChange}
              className="w-full px-3 py-1.5 pr-6 text-sm rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-gray-400">%</span>
          </div>
        </div>
        <QuoteTotals
          subtotal={quote.subtotal}
          discountPct={quote.discount_pct}
          taxPct={quote.tax_pct}
        />
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">Notes</label>
        <textarea
          rows={3}
          defaultValue={quote.notes ?? ''}
          onBlur={(e) => updateQuote.mutate({ id: quoteId, updates: { notes: e.target.value } })}
          placeholder="Add notes or special instructions…"
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <AddCatalogItemModal
        open={catalogOpen}
        onClose={() => setCatalogOpen(false)}
        onAdd={handleAddFromCatalog}
      />
    </div>
  );
}

function QuoteLineItemRow({
  item,
  onChange,
  onDelete,
}: {
  item: QuoteItem;
  onChange: (id: string, field: keyof QuoteItem, value: string | number) => void;
  onDelete: () => void;
}) {
  return (
    <tr className="group">
      <td className="px-4 py-2">
        <input
          type="text"
          defaultValue={item.name}
          onBlur={(e) => onChange(item.id, 'name', e.target.value)}
          className="w-full text-sm font-medium text-gray-900 bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-400 rounded px-1 py-0.5"
        />
        {item.description && (
          <input
            type="text"
            defaultValue={item.description}
            onBlur={(e) => onChange(item.id, 'description', e.target.value)}
            className="w-full text-xs text-gray-500 bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-400 rounded px-1 py-0.5 mt-0.5"
          />
        )}
      </td>
      <td className="px-4 py-2 hidden md:table-cell text-xs text-gray-500">
        {item.width_in && `${item.width_in}"W`}
        {item.height_in && ` × ${item.height_in}"H`}
        {item.depth_in && ` × ${item.depth_in}"D`}
      </td>
      <td className="px-4 py-2 text-right">
        <input
          type="number"
          min={1}
          defaultValue={item.quantity}
          onBlur={(e) => onChange(item.id, 'quantity', parseInt(e.target.value, 10))}
          className="w-14 text-sm text-right bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-400 rounded px-1 py-0.5 text-gray-900"
        />
      </td>
      <td className="px-4 py-2 text-right">
        <input
          type="number"
          min={0}
          step={0.01}
          defaultValue={item.unit_price}
          onBlur={(e) => onChange(item.id, 'unit_price', parseFloat(e.target.value))}
          className="w-24 text-sm text-right bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-400 rounded px-1 py-0.5 text-gray-900"
        />
      </td>
      <td className="px-4 py-2 text-right text-sm font-medium text-gray-900">
        {formatCurrency(item.line_total)}
      </td>
      <td className="px-3 py-2 text-right">
        <button
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 p-1 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </td>
    </tr>
  );
}
