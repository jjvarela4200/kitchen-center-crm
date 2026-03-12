import { formatCurrency } from '@/lib/utils';

interface QuoteTotalsProps {
  subtotal: number;
  discountPct: number;
  taxPct: number;
}

export function QuoteTotals({ subtotal, discountPct, taxPct }: QuoteTotalsProps) {
  const discountAmount = subtotal * (discountPct / 100);
  const taxable = subtotal - discountAmount;
  const taxAmount = taxable * (taxPct / 100);
  const total = taxable + taxAmount;

  return (
    <div className="w-full max-w-xs ml-auto space-y-2 text-sm">
      <div className="flex justify-between text-gray-600">
        <span>Subtotal</span>
        <span>{formatCurrency(subtotal)}</span>
      </div>
      {discountPct > 0 && (
        <div className="flex justify-between text-green-700">
          <span>Discount ({discountPct}%)</span>
          <span>-{formatCurrency(discountAmount)}</span>
        </div>
      )}
      <div className="flex justify-between text-gray-600">
        <span>Tax ({taxPct}%)</span>
        <span>{formatCurrency(taxAmount)}</span>
      </div>
      <div className="flex justify-between font-bold text-gray-900 text-base border-t border-gray-200 pt-2 mt-2">
        <span>Total</span>
        <span>{formatCurrency(total)}</span>
      </div>
    </div>
  );
}
