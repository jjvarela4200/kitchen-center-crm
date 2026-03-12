import { NewQuoteView } from '@/components/quotes/NewQuoteView';

export const metadata = { title: 'New Quote — Kitchen Center CRM' };

export default async function NewQuotePage({
  searchParams,
}: {
  searchParams: Promise<{ leadId?: string }>;
}) {
  const { leadId } = await searchParams;
  return <NewQuoteView leadId={leadId} />;
}
