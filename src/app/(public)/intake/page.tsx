import { LeadIntakeForm } from '@/components/leads/LeadIntakeForm';

export const metadata = {
  title: 'Request a Quote — Kitchen Center',
  description: 'Tell us about your cabinet project and we\'ll get back to you within 1–2 business days.',
};

export default function IntakePage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Request a Free Estimate</h1>
        <p className="text-gray-600 mt-1">
          Fill out the form below and a Kitchen Center specialist will contact you within 1–2 business days.
        </p>
      </div>
      <LeadIntakeForm />
    </div>
  );
}
