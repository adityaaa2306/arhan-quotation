import { useLayoutEffect, useRef, useState } from "react";
import { paymentTermsText } from "../../data/commercialTerms";
import type { CommercialTerms, QuotationTotals } from "../../types/quotation";
import { amountInWords, formatMoney, type QuotationCurrency } from "../../utils/money";
import { FitAmount, fitPtForWidth } from "./FitAmount";

type TermRow = { label: string; value: string; wrap?: boolean };

function termRows(terms: CommercialTerms, japan: boolean, bankChargeText: string): TermRow[] {
  const payment = { label: "Payment Terms", value: paymentTermsText(terms), wrap: true };
  const packing = { label: "Packing", value: terms.packingForwarding };
  const freight = { label: "Freight", value: terms.freightInsurance };
  const delivery = { label: "Delivery", value: terms.deliverySchedule, wrap: true };
  if (japan) {
    return [
      { label: "Prices", value: terms.priceBasis },
      payment,
      packing,
      freight,
      delivery,
      { label: "Bank Charges", value: bankChargeText },
    ];
  }
  return [
    { label: "Prices", value: terms.priceBasis },
    { label: "Tax", value: terms.tax, wrap: true },
    payment,
    packing,
    freight,
    delivery,
  ];
}

const GRAND_PREFERRED_PT = 15;
const GRAND_MIN_PT = 12;

type Props = {
  terms: CommercialTerms;
  japan?: boolean;
  bankChargeText?: string;
};

function amountColumnWidth(row: HTMLElement) {
  const style = getComputedStyle(row);
  const pad =
    (Number.parseFloat(style.paddingLeft) || 0) +
    (Number.parseFloat(style.paddingRight) || 0);
  const gap =
    Number.parseFloat(style.columnGap || style.gap) || 0;
  const label = row.children[0] as HTMLElement | undefined;
  const colon = row.children[1] as HTMLElement | undefined;
  const labelW = label?.offsetWidth ?? 0;
  const colonW = colon?.offsetWidth ?? 0;
  return Math.max(0, row.clientWidth - pad - labelW - colonW - gap * 2);
}

function GrandTotalRow({
  text,
  preferredPt,
  minPt,
}: {
  text: string;
  preferredPt: number;
  minPt: number;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const [fontPt, setFontPt] = useState(preferredPt);

  useLayoutEffect(() => {
    const row = rowRef.current;
    const probe = probeRef.current;
    if (!row || !probe) return;

    const fit = () => {
      if (!text || row.clientWidth < 2) {
        setFontPt(preferredPt);
        return;
      }

      const measure = (pt: number) => {
        probe.style.fontSize = `${pt}pt`;
        return probe.scrollWidth;
      };

      const tracks = row.parentElement
        ? getComputedStyle(row.parentElement)
            .gridTemplateColumns.split(" ")
            .map((part) => Number.parseFloat(part) || 0)
        : [];
      const track = tracks.length >= 3 ? tracks[2] : 0;
      const oneLine = track > 2 ? track : amountColumnWidth(row);
      const inline = fitPtForWidth(
        measure,
        oneLine,
        preferredPt,
        minPt,
      );
      setFontPt(inline.size);
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(row);
    return () => observer.disconnect();
  }, [text, preferredPt, minPt]);

  return (
    <div ref={rowRef} className="atpl-summary__grand">
      <span className="atpl-summary__label">Grand Total</span>
      <span className="atpl-summary__colon">:</span>
      <span
        className="atpl-summary__grand-value"
        style={{ fontSize: `${fontPt}pt` }}
      >
        {text}
      </span>
      <span
        ref={probeRef}
        className="atpl-summary__fit-probe"
        aria-hidden="true"
      >
        {text}
      </span>
    </div>
  );
}

export function AtplTermsSummary({ terms, japan = false, bankChargeText = "" }: Props) {
  const rows = termRows(terms, japan, bankChargeText);
  return (
    <div className="atpl-lower">
      <section className="atpl-block">
        <div className="atpl-label atpl-label--cut">
          COMMERCIAL TERMS &amp; CONDITIONS
        </div>
        <table className="atpl-panel atpl-panel--terms">
          <colgroup>
            <col className="atpl-panel__col-term" />
            <col className="atpl-panel__col-colon" />
            <col />
          </colgroup>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.label} className={row.wrap ? "atpl-panel__wrap" : undefined}>
                <th scope="row">
                  {index + 1}. {row.label}
                </th>
                <td className="atpl-panel__colon">:</td>
                <td className="atpl-panel__value">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="atpl-thanks">
          Thanking you with warm regards,
          <br />
          <strong>
            {japan ? "Arhan Japan Kabushiki Kaisha" : "Arhan Technologies Pvt. Ltd."}
          </strong>
        </p>
      </section>
    </div>
  );
}

export function AtplCommercialSummary({
  totals,
  hasValues,
  currency = "INR",
  gstLabel,
  largeGrand = true,
  freightLabel = "Freight & Insurance",
  showBankCharges = false,
}: {
  totals: QuotationTotals;
  hasValues: boolean;
  currency?: QuotationCurrency;
  gstLabel?: string;
  largeGrand?: boolean;
  freightLabel?: string;
  showBankCharges?: boolean;
}) {
  const subTotal = hasValues ? formatMoney(totals.subTotal, currency) : "";
  const freight = hasValues ? formatMoney(totals.freightAmount, currency) : "";
  const packing = hasValues ? formatMoney(totals.packingAmount, currency) : "";
  const bankCharges = hasValues ? formatMoney(totals.bankCharges, currency) : "";
  const gst = hasValues ? formatMoney(totals.gstAmount, currency) : "";
  const grandTotal = hasValues ? formatMoney(totals.grandTotal, currency) : "";
  const words = hasValues ? amountInWords(totals.grandTotal, currency) : "";

  return (
    <div className="atpl-summary-sign">
      <section className="atpl-block">
        <div className="atpl-label atpl-label--cut">COMMERCIAL SUMMARY</div>
        <div className="atpl-summary-table">
          <div className="atpl-summary__nums">
            <div className="atpl-summary__row">
              <span className="atpl-summary__label">Total Annexure Sub-Totals</span>
              <span className="atpl-summary__colon">:</span>
              <FitAmount
                className="atpl-summary__value"
                text={subTotal}
                preferredPt={10}
                minPt={8}
              />
            </div>
            <div className="atpl-summary__row">
              <span className="atpl-summary__label">{freightLabel}</span>
              <span className="atpl-summary__colon">:</span>
              <FitAmount
                className="atpl-summary__value"
                text={freight}
                preferredPt={10}
                minPt={8}
              />
            </div>
            <div className="atpl-summary__row">
              <span className="atpl-summary__label">Packing &amp; Forwarding</span>
              <span className="atpl-summary__colon">:</span>
              <FitAmount
                className="atpl-summary__value"
                text={packing}
                preferredPt={10}
                minPt={8}
              />
            </div>
            {showBankCharges ? (
              <div className="atpl-summary__row">
                <span className="atpl-summary__label">Bank Charges</span>
                <span className="atpl-summary__colon">:</span>
                <FitAmount
                  className="atpl-summary__value"
                  text={bankCharges}
                  preferredPt={10}
                  minPt={8}
                />
              </div>
            ) : null}
            {gstLabel ? (
              <div className="atpl-summary__row">
                <span className="atpl-summary__label">{gstLabel}</span>
                <span className="atpl-summary__colon">:</span>
                <FitAmount
                  className="atpl-summary__value"
                  text={gst}
                  preferredPt={10}
                  minPt={8}
                />
              </div>
            ) : null}
            <GrandTotalRow
              text={grandTotal}
              preferredPt={largeGrand ? GRAND_PREFERRED_PT : 12.5}
              minPt={largeGrand ? GRAND_MIN_PT : 10.5}
            />
          </div>
          <div className="atpl-summary__words">
            <span className="atpl-summary__words-label">Amount In Words</span>
            <span className="atpl-summary__words-colon">:</span>{" "}
            <span className="atpl-summary__words-value">{words}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
