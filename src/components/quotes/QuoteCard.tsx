import Link from 'next/link';
import { Card, CardBody } from '@/components/ui/Card';
import { QuoteStatusBadge } from './QuoteStatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Quote } from '@/types/quote';
import { FileText } from 'lucide-react';

export function QuoteCard({ quote }: { quote: Quote }) {
  return (
    <Link href={`/quotes/${quote.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
        <CardBody className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span className="text-sm font-semibold text-gray-900">{quote.quote_number}</span>
            </div>
            <QuoteStatusBadge status={quote.status} />
          </div>
          <div className="text-xl font-bold text-gray-900">{formatCurrency(quote.total)}</div>
          <div className="text-xs text-gray-500">Created {formatDate(quote.created_at)}</div>
        </CardBody>
      </Card>
    </Link>
  );
}
