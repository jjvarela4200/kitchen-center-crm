export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import { getAdapter } from '@/lib/db';
import { renderToBuffer } from '@react-pdf/renderer';
import { createElement, type ReactElement } from 'react';
import { QuotePDFDocument } from '@/components/pdf/QuotePDFDocument';
import type { DocumentProps } from '@react-pdf/renderer';
import sgMail from '@sendgrid/mail';

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const adapter = getAdapter();
  const quote = await adapter.getQuoteById(id);

  if (!quote) {
    return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
  }
  if (!quote.lead?.email) {
    return NextResponse.json({ error: 'Lead has no email address' }, { status: 422 });
  }

  // Generate PDF
  const pdfBuffer = await renderToBuffer(
    createElement(QuotePDFDocument, { quote }) as unknown as ReactElement<DocumentProps>
  );

  const apiKey = process.env.SENDGRID_API_KEY;
  const fromEmail = process.env.SENDGRID_FROM_EMAIL ?? 'quotes@kitchencenter.com';
  const fromName = process.env.SENDGRID_FROM_NAME ?? 'Kitchen Center';

  const discountAmount = quote.subtotal * (quote.discount_pct / 100);
  const taxable = quote.subtotal - discountAmount;
  const total = taxable * (1 + quote.tax_pct / 100);

  if (!apiKey) {
    // Dev mode: log and skip actual send
    console.log(`[send-quote] No SENDGRID_API_KEY — would send quote ${quote.quote_number} to ${quote.lead.email}`);
  } else {
    sgMail.setApiKey(apiKey);

    await sgMail.send({
      to: { email: quote.lead.email, name: quote.lead.full_name },
      from: { email: fromEmail, name: fromName },
      subject: `Your Quote from Kitchen Center — ${quote.quote_number}`,
      text: buildPlainText(quote.lead.full_name, quote.quote_number, total),
      html: buildHtml(quote.lead.full_name, quote.quote_number, total, fromName),
      attachments: [
        {
          content: Buffer.from(pdfBuffer).toString('base64'),
          filename: `${quote.quote_number}.pdf`,
          type: 'application/pdf',
          disposition: 'attachment',
        },
      ],
    });
  }

  // Mark quote as sent
  await adapter.updateQuote(id, { status: 'sent' });

  return NextResponse.json({ success: true });
}

// ─── Email templates ──────────────────────────────────────────────────────────

function buildPlainText(clientName: string, quoteNumber: string, total: number): string {
  return [
    `Hi ${clientName},`,
    '',
    `Thank you for your interest in Kitchen Center. Please find your quote ${quoteNumber} attached to this email.`,
    '',
    `Quote Total: $${total.toFixed(2)}`,
    '',
    'If you have any questions or would like to move forward, please reply to this email or give us a call.',
    '',
    'Best regards,',
    'Kitchen Center',
  ].join('\n');
}

function buildHtml(clientName: string, quoteNumber: string, total: number, company: string): string {
  const totalFormatted = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(total);
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:40px 20px">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;max-width:600px;width:100%">
        <!-- Header -->
        <tr>
          <td style="background:#1e293b;padding:28px 36px">
            <span style="color:#ffffff;font-size:22px;font-weight:700">${company}</span>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:36px">
            <p style="margin:0 0 16px;font-size:16px;color:#374151">Hi ${clientName},</p>
            <p style="margin:0 0 16px;font-size:15px;color:#4b5563;line-height:1.6">
              Thank you for your interest in ${company}. Please find your quote
              <strong style="color:#111827">${quoteNumber}</strong> attached to this email.
            </p>
            <!-- Total box -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;margin:24px 0">
              <tr>
                <td style="padding:16px 20px">
                  <span style="font-size:13px;color:#15803d;font-weight:500;text-transform:uppercase;letter-spacing:.05em">Quote Total</span><br>
                  <span style="font-size:28px;font-weight:700;color:#111827">${totalFormatted}</span>
                </td>
              </tr>
            </table>
            <p style="margin:0 0 16px;font-size:15px;color:#4b5563;line-height:1.6">
              If you have any questions or would like to move forward, simply reply to this email or give us a call.
            </p>
            <p style="margin:0;font-size:15px;color:#4b5563">
              Best regards,<br>
              <strong style="color:#111827">${company}</strong>
            </p>
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="background:#f9fafb;padding:16px 36px;border-top:1px solid #e5e7eb">
            <p style="margin:0;font-size:12px;color:#9ca3af;text-align:center">
              This quote was generated by ${company} · Please keep this email for your records
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
