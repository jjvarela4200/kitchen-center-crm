import { QuoteListView } from '@/components/quotes/QuoteListView';

export const metadata = { title: 'Quotes — Kitchen Center CRM' };

export default function QuotesPage() {
  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Quotes</h1>
        <p className="text-sm text-gray-500 mt-0.5">All quotes across every lead.</p>
      </div>
      <QuoteListView />
    </div>
  );
}
