import type { CommercialTerms, QuotationTotals } from "../../types/quotation";
import { formatINRCurrency } from "../../utils/money";

const TERM_ROWS: { key: keyof CommercialTerms; label: string }[] = [
  { key: "deliverySchedule", label: "Delivery Schedule" },
  { key: "freightInsurance", label: "Freight & Insurance" },
  { key: "paymentTerms", label: "Payment Terms" },
  { key: "packingForwarding", label: "Packing & Forwarding" },
  { key: "validity", label: "Validity" },
];

type TermsSummaryProps = {
  terms: CommercialTerms;
  totals: QuotationTotals;
  hasValues: boolean;
  gstLabel: string;
};

export function TermsSummary({
  terms,
  totals,
  hasValues,
  gstLabel,
}: TermsSummaryProps) {
  return (
    <div className="qm-lower">
      <section className="qm-terms">
        <div className="qm-tab">COMMERCIAL TERMS &amp; CONDITIONS</div>
        {TERM_ROWS.map((row, index) => (
          <div key={row.key} className="qm-terms__row">
            <span className="qm-terms__label">
              {index + 1}. {row.label}
            </span>
            <span>:</span>
            <div className="qm-terms__box">{terms[row.key]}</div>
          </div>
        ))}
      </section>

      <section className="qm-summary">
          <div className="qm-tab qm-tab--navy qm-tab--bar">SUMMARY</div>
        <div className="qm-summary__row">
          <span className="qm-summary__label">Sub Total</span>
          <span>:</span>
          <span className="qm-summary__value">
            {hasValues ? formatINRCurrency(totals.subTotal) : ""}
          </span>
        </div>
        <div className="qm-summary__row">
          <span className="qm-summary__label">Freight &amp; Insurance</span>
          <span>:</span>
          <span className="qm-summary__value">
            {hasValues ? formatINRCurrency(totals.freightAmount) : ""}
          </span>
        </div>
        <div className="qm-summary__row">
          <span className="qm-summary__label">Packing &amp; Forwarding</span>
          <span>:</span>
          <span className="qm-summary__value">
            {hasValues ? formatINRCurrency(totals.packingAmount) : ""}
          </span>
        </div>
        <div className="qm-summary__row">
          <span className="qm-summary__label">{gstLabel}</span>
          <span>:</span>
          <span className="qm-summary__value">
            {hasValues ? formatINRCurrency(totals.gstAmount) : ""}
          </span>
        </div>
        <div className="qm-summary__row">
          <span className="qm-summary__label">Round Off</span>
          <span>:</span>
          <span className="qm-summary__value">
            {hasValues ? formatINRCurrency(totals.roundOff) : ""}
          </span>
        </div>
        <div className="qm-summary__grand">
          <span className="qm-summary__grand-label">Grand Total :</span>
          <span className="qm-summary__grand-value">
            {hasValues ? formatINRCurrency(totals.grandTotal) : ""}
          </span>
        </div>
      </section>
    </div>
  );
}
