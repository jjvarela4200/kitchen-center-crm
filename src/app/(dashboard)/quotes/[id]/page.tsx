import { QuoteBuilder } from '@/components/quotes/QuoteBuilder';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';

export const metadata = { title: 'Quote — Kitchen Center CRM' };

export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="p-6 space-y-4">
      <Link href="/quotes" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700">
        <ChevronLeft className="w-4 h-4" />
        Quotes
      </Link>
      <QuoteBuilder quoteId={id} />
    </div>
  );
}
