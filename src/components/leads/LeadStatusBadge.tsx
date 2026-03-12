import { Badge } from '@/components/ui/Badge';
import type { LeadStatus } from '@/types/lead';
import { LEAD_STATUS_LABELS } from '@/types/lead';

const STATUS_VARIANT: Record<LeadStatus, 'blue' | 'yellow' | 'purple' | 'orange' | 'green' | 'red'> = {
  new: 'blue',
  contacted: 'yellow',
  qualified: 'purple',
  quoted: 'orange',
  won: 'green',
  lost: 'red',
};

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  return <Badge variant={STATUS_VARIANT[status]}>{LEAD_STATUS_LABELS[status]}</Badge>;
}
