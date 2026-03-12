import { CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function IntakeSuccessPage() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-6">
        <CheckCircle className="h-9 w-9 text-green-600" />
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Request Submitted!</h1>
      <p className="text-gray-600 max-w-sm mb-8">
        Thank you for reaching out. A member of our team will contact you within 1–2 business days
        to discuss your project.
      </p>
      <Link
        href="/intake"
        className="text-sm text-blue-600 hover:underline"
      >
        Submit another request
      </Link>
    </div>
  );
}
