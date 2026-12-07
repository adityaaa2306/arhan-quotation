import type { QuotationTotals } from "../../types/quotation";
import { formatINR } from "../../utils/money";

type TotalsProps = {
  totals: QuotationTotals;
  hasValues: boolean;
};

export function Totals({ totals, hasValues }: TotalsProps) {
  return (
    <section className="q-totals">
      <div className="q-totals__row">
        <span className="q-totals__label">Sub Total</span>
        <span className="q-totals__value">
          {hasValues ? formatINR(totals.subTotal) : ""}
        </span>
      </div>
      <div className="q-totals__row">
        <span className="q-totals__label">Freight &amp; Insurance</span>
        <span className="q-totals__value">
          {hasValues ? formatINR(totals.freightAmount) : ""}
        </span>
      </div>
      <div className="q-totals__row">
        <span className="q-totals__label">Packing &amp; Forwarding</span>
        <span className="q-totals__value">
          {hasValues ? formatINR(totals.packingAmount) : ""}
        </span>
      </div>
      <div className="q-totals__row">
        <span className="q-totals__label">GST Amount</span>
        <span className="q-totals__value">
          {hasValues ? formatINR(totals.gstAmount) : ""}
        </span>
      </div>
      <div className="q-totals__row">
        <span className="q-totals__label">Round Off</span>
        <span className="q-totals__value">
          {hasValues ? formatINR(totals.roundOff) : ""}
        </span>
      </div>
      <div className="q-totals__row q-totals__row--grand">
        <span className="q-totals__label">Grand Total</span>
        <span className="q-totals__value">
          {hasValues ? formatINR(totals.grandTotal) : ""}
        </span>
      </div>
    </section>
  );
}
