'use client';

import { useState } from 'react';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { LeadStatusBadge } from './LeadStatusBadge';
import { Select } from '@/components/ui/Select';
import { useUpdateLead } from '@/hooks/useLeads';
import { formatDate, formatCurrency } from '@/lib/utils';
import { PROJECT_TYPE_LABELS, BUDGET_RANGE_LABELS, TIMELINE_LABELS } from '@/types/lead';
import type { Lead, LeadStatus } from '@/types/lead';
import { Phone, Mail, MapPin, Calendar, FileText } from 'lucide-react';

export function LeadDetailCard({ lead }: { lead: Lead }) {
  const [status, setStatus] = useState<LeadStatus>(lead.status);
  const updateLead = useUpdateLead();

  async function handleStatusChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newStatus = e.target.value as LeadStatus;
    setStatus(newStatus);
    await updateLead.mutateAsync({ id: lead.id, updates: { status: newStatus } });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Contact Info */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{lead.full_name}</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                Lead submitted {formatDate(lead.created_at)} · Source: {lead.source.replace('_', ' ')}
              </p>
            </div>
            <LeadStatusBadge status={status} />
          </div>
        </CardHeader>
        <CardBody className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a href={`mailto:${lead.email}`} className="flex items-center gap-2 text-sm text-blue-600 hover:underline">
            <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
            {lead.email}
          </a>
          {lead.phone && (
            <a href={`tel:${lead.phone}`} className="flex items-center gap-2 text-sm text-blue-600 hover:underline">
              <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
              {lead.phone}
            </a>
          )}
          {(lead.city || lead.address) && (
            <div className="flex items-start gap-2 text-sm text-gray-700">
              <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
              <div>
                {lead.address && <div>{lead.address}</div>}
                {lead.city && (
                  <div>
                    {lead.city}
                    {lead.state && `, ${lead.state}`}
                    {lead.zip && ` ${lead.zip}`}
                  </div>
                )}
              </div>
            </div>
          )}
          {lead.timeline && (
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
              {TIMELINE_LABELS[lead.timeline]}
            </div>
          )}
        </CardBody>
        {lead.notes && (
          <CardBody className="border-t border-gray-100">
            <p className="text-sm font-medium text-gray-700 mb-1">Notes</p>
            <p className="text-sm text-gray-600 whitespace-pre-wrap">{lead.notes}</p>
          </CardBody>
        )}
        {lead.blueprint_urls && lead.blueprint_urls.length > 0 && (
          <CardBody className="border-t border-gray-100">
            <p className="text-sm font-medium text-gray-700 mb-2">Blueprints / Floor Plans</p>
            <ul className="space-y-1.5">
              {lead.blueprint_urls.map((url, i) => {
                const filename = url.split('/').pop() ?? `File ${i + 1}`;
                return (
                  <li key={i}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                    >
                      <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      {filename}
                    </a>
                  </li>
                );
              })}
            </ul>
          </CardBody>
        )}
      </Card>

      {/* Project Details + Status */}
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <h3 className="text-sm font-semibold text-gray-900">Project Details</h3>
          </CardHeader>
          <CardBody className="space-y-3">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Type</p>
              <p className="text-sm font-medium text-gray-900 mt-0.5">
                {PROJECT_TYPE_LABELS[lead.project_type]}
              </p>
            </div>
            {lead.budget_range && (
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Budget</p>
                <p className="text-sm font-medium text-gray-900 mt-0.5">
                  {BUDGET_RANGE_LABELS[lead.budget_range]}
                </p>
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-sm font-semibold text-gray-900">Update Status</h3>
          </CardHeader>
          <CardBody>
            <Select value={status} onChange={handleStatusChange} disabled={updateLead.isPending}>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="quoted">Quoted</option>
              <option value="won">Won</option>
              <option value="lost">Lost</option>
            </Select>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
