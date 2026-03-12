import { LeadTable } from '@/components/leads/LeadTable';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';

export const metadata = { title: 'Leads — Kitchen Center CRM' };

export default function LeadsPage() {
  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Leads</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage customer inquiries through the pipeline.</p>
        </div>
        <Link href="/intake" target="_blank">
          <Button variant="outline" size="sm">
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Intake Form
          </Button>
        </Link>
      </div>
      <LeadTable />
    </div>
  );
}
