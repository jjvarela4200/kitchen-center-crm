import { LeadDetailView } from '@/components/leads/LeadDetailView';

export const metadata = { title: 'Lead Detail — Kitchen Center CRM' };

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LeadDetailView leadId={id} />;
}
