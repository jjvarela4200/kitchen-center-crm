import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import type { Quote } from '@/types/quote';

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 10,
    paddingTop: 40,
    paddingBottom: 60,
    paddingHorizontal: 50,
    color: '#1f2937',
  },
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  companyName: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#2563eb',
  },
  companyTagline: {
    fontSize: 9,
    color: '#6b7280',
    marginTop: 2,
  },
  quoteLabel: {
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
    color: '#111827',
    textAlign: 'right',
  },
  quoteNumber: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'right',
    marginTop: 2,
  },
  // Meta section
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 16,
  },
  metaBlock: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 10,
    color: '#111827',
  },
  metaValueSmall: {
    fontSize: 9,
    color: '#374151',
    marginTop: 2,
  },
  // Divider
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    marginBottom: 16,
  },
  // Items table
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginBottom: 1,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  tableRowAlt: {
    backgroundColor: '#fafafa',
  },
  colItem: { flex: 3 },
  colDims: { flex: 2 },
  colQty: { width: 32, textAlign: 'right' },
  colPrice: { width: 60, textAlign: 'right' },
  colTotal: { width: 65, textAlign: 'right' },
  th: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#6b7280', textTransform: 'uppercase' },
  td: { fontSize: 9, color: '#111827' },
  tdSub: { fontSize: 8, color: '#6b7280', marginTop: 1 },
  // Totals
  totalsSection: {
    marginTop: 16,
    alignItems: 'flex-end',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 24,
    marginBottom: 3,
  },
  totalLabel: { fontSize: 9, color: '#374151', width: 100, textAlign: 'right' },
  totalValue: { fontSize: 9, color: '#111827', width: 70, textAlign: 'right' },
  grandTotalLabel: { fontSize: 11, fontFamily: 'Helvetica-Bold', color: '#111827', width: 100, textAlign: 'right' },
  grandTotalValue: { fontSize: 11, fontFamily: 'Helvetica-Bold', color: '#111827', width: 70, textAlign: 'right' },
  // Notes / Terms
  sectionTitle: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: '#374151',
    marginBottom: 4,
    marginTop: 16,
  },
  bodyText: {
    fontSize: 9,
    color: '#6b7280',
    lineHeight: 1.5,
  },
  // Footer
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 50,
    right: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 8,
  },
  footerText: {
    fontSize: 8,
    color: '#9ca3af',
  },
});

function fmt(n: number) {
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export function QuotePDFDocument({ quote }: { quote: Quote }) {
  const items = quote.items ?? [];
  const discountAmount = quote.subtotal * (quote.discount_pct / 100);
  const taxable = quote.subtotal - discountAmount;
  const taxAmount = taxable * (quote.tax_pct / 100);

  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.companyName}>Kitchen Center</Text>
            <Text style={styles.companyTagline}>Custom Cabinet Solutions</Text>
          </View>
          <View>
            <Text style={styles.quoteLabel}>QUOTE</Text>
            <Text style={styles.quoteNumber}>{quote.quote_number}</Text>
          </View>
        </View>

        {/* Meta */}
        <View style={styles.metaRow}>
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>Bill To</Text>
            <Text style={styles.metaValue}>{quote.lead?.full_name ?? '—'}</Text>
            <Text style={styles.metaValueSmall}>{quote.lead?.email ?? ''}</Text>
            {quote.lead?.phone && <Text style={styles.metaValueSmall}>{quote.lead.phone}</Text>}
            {quote.lead?.city && (
              <Text style={styles.metaValueSmall}>
                {quote.lead.city}{quote.lead.state ? `, ${quote.lead.state}` : ''}
              </Text>
            )}
          </View>
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>Date</Text>
            <Text style={styles.metaValue}>{fmtDate(quote.created_at)}</Text>
            {quote.valid_until && (
              <>
                <Text style={[styles.metaLabel, { marginTop: 8 }]}>Valid Until</Text>
                <Text style={styles.metaValue}>{fmtDate(quote.valid_until)}</Text>
              </>
            )}
          </View>
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>Status</Text>
            <Text style={styles.metaValue}>{quote.status.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Items Table */}
        <View style={styles.tableHeader}>
          <Text style={[styles.th, styles.colItem]}>Item / Description</Text>
          <Text style={[styles.th, styles.colDims]}>Dimensions</Text>
          <Text style={[styles.th, styles.colQty]}>Qty</Text>
          <Text style={[styles.th, styles.colPrice]}>Unit Price</Text>
          <Text style={[styles.th, styles.colTotal]}>Total</Text>
        </View>

        {items.map((item, i) => (
          <View key={item.id} style={[styles.tableRow, i % 2 === 1 ? styles.tableRowAlt : {}]}>
            <View style={styles.colItem}>
              <Text style={styles.td}>{item.name}</Text>
              {item.description && <Text style={styles.tdSub}>{item.description}</Text>}
              {item.finish_color && <Text style={styles.tdSub}>Finish: {item.finish_color}</Text>}
            </View>
            <View style={styles.colDims}>
              {(item.width_in || item.height_in || item.depth_in) ? (
                <Text style={styles.td}>
                  {[
                    item.width_in && `${item.width_in}"W`,
                    item.height_in && `${item.height_in}"H`,
                    item.depth_in && `${item.depth_in}"D`,
                  ]
                    .filter(Boolean)
                    .join(' × ')}
                </Text>
              ) : (
                <Text style={styles.td}>—</Text>
              )}
            </View>
            <Text style={[styles.td, styles.colQty]}>{item.quantity}</Text>
            <Text style={[styles.td, styles.colPrice]}>{fmt(item.unit_price)}</Text>
            <Text style={[styles.td, styles.colTotal]}>{fmt(item.line_total)}</Text>
          </View>
        ))}

        {/* Totals */}
        <View style={styles.totalsSection}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>{fmt(quote.subtotal)}</Text>
          </View>
          {quote.discount_pct > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Discount ({quote.discount_pct}%)</Text>
              <Text style={styles.totalValue}>-{fmt(discountAmount)}</Text>
            </View>
          )}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tax ({quote.tax_pct}%)</Text>
            <Text style={styles.totalValue}>{fmt(taxAmount)}</Text>
          </View>
          <View style={[styles.totalRow, { marginTop: 4 }]}>
            <Text style={styles.grandTotalLabel}>Total</Text>
            <Text style={styles.grandTotalValue}>{fmt(quote.total)}</Text>
          </View>
        </View>

        {/* Notes */}
        {quote.notes && (
          <>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.bodyText}>{quote.notes}</Text>
          </>
        )}

        {/* Terms */}
        {quote.terms && (
          <>
            <Text style={styles.sectionTitle}>Terms & Conditions</Text>
            <Text style={styles.bodyText}>{quote.terms}</Text>
          </>
        )}

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>Kitchen Center · Custom Cabinet Solutions</Text>
          <Text style={styles.footerText}>{quote.quote_number}</Text>
        </View>
      </Page>
    </Document>
  );
}
