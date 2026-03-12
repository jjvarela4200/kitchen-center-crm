import { DashboardOverview } from '@/components/dashboard/DashboardOverview';

export const metadata = { title: 'Dashboard — Kitchen Center CRM' };

export default function DashboardPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Overview of leads and quotes.</p>
      </div>
      <DashboardOverview />
    </div>
  );
}
