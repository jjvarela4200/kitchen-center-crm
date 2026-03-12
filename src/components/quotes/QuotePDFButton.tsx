import { Download } from 'lucide-react';

export function QuotePDFButton({ quoteId, quoteNumber }: { quoteId: string; quoteNumber: string }) {
  return (
    <a
      href={`/quotes/${quoteId}/pdf`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors"
      title={`Download ${quoteNumber}.pdf`}
    >
      <Download className="w-4 h-4" />
      Export PDF
    </a>
  );
}
