export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import { getAdapter } from '@/lib/db';
import { renderToBuffer } from '@react-pdf/renderer';
import { createElement, type ReactElement } from 'react';
import { QuotePDFDocument } from '@/components/pdf/QuotePDFDocument';
import type { DocumentProps } from '@react-pdf/renderer';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const quote = await getAdapter().getQuoteById(id);
    if (!quote) {
      return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
    }

    const pdfBuffer = await renderToBuffer(
      createElement(QuotePDFDocument, { quote }) as unknown as ReactElement<DocumentProps>
    );

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${quote.quote_number}.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('PDF generation error:', err);
    return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 });
  }
}
