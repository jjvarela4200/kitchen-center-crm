import { Badge } from '@/components/ui/Badge';
import type { QuoteStatus } from '@/types/quote';
import { QUOTE_STATUS_LABELS } from '@/types/quote';

const STATUS_VARIANT: Record<QuoteStatus, 'gray' | 'blue' | 'yellow' | 'green' | 'red'> = {
  draft: 'gray',
  sent: 'blue',
  accepted: 'green',
  declined: 'red',
  expired: 'yellow',
};

export function QuoteStatusBadge({ status }: { status: QuoteStatus }) {
  return <Badge variant={STATUS_VARIANT[status]}>{QUOTE_STATUS_LABELS[status]}</Badge>;
}
