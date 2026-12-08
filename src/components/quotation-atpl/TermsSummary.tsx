import { useLayoutEffect, useRef, useState } from "react";
import type { CommercialTerms, QuotationTotals } from "../../types/quotation";
import { amountInWords, formatMoney, type QuotationCurrency } from "../../utils/money";
import { FitAmount, fitPtForWidth } from "./FitAmount";

const INDIA_TERM_ROWS: { key: keyof CommercialTerms; label: string }[] = [
  { key: "priceBasis", label: "Prices" },
  { key: "tax", label: "Tax" },
  { key: "paymentTerms", label: "Payment Terms" },
  { key: "deliverySchedule", label: "Delivery Schedule" },
  { key: "packingForwarding", label: "Packaging" },
  { key: "freightInsurance", label: "Freight (2%)" },
  { key: "warranty", label: "Warranty" },
];

const JAPAN_TERM_ROWS: { key: keyof CommercialTerms; label: string }[] = [
  { key: "deliverySchedule", label: "Delivery Schedule" },
  { key: "paymentTerms", label: "Payment Terms" },
  { key: "freightInsurance", label: "Freight" },
  { key: "packingForwarding", label: "Packaging" },
  { key: "validity", label: "Validity" },
  { key: "scopeOfSupply", label: "Scope of Supply" },
];

const GRAND_PREFERRED_PT = 13;
const GRAND_MIN_PT = 11;

type Props = {
  terms: CommercialTerms;
  japan?: boolean;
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

export function AtplTermsSummary({ terms, japan = false }: Props) {
  const rows = japan ? JAPAN_TERM_ROWS : INDIA_TERM_ROWS;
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
              <tr
                key={row.key}
                className={
                  japan && index === rows.length - 1 ? "atpl-panel__scope" : undefined
                }
              >
                <th scope="row">
                  {index + 1}. {row.label}
                </th>
                <td className="atpl-panel__colon">:</td>
                <td className="atpl-panel__value">{terms[row.key]}</td>
              </tr>
            ))}
          </tbody>
        </table>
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
}: {
  totals: QuotationTotals;
  hasValues: boolean;
  currency?: QuotationCurrency;
  gstLabel?: string;
  largeGrand?: boolean;
}) {
  const subTotal = hasValues ? formatMoney(totals.subTotal, currency) : "";
  const freight = hasValues ? formatMoney(totals.freightAmount, currency) : "";
  const packing = hasValues ? formatMoney(totals.packingAmount, currency) : "";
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
                preferredPt={9}
                minPt={7.5}
              />
            </div>
            <div className="atpl-summary__row">
              <span className="atpl-summary__label">Freight &amp; Insurance</span>
              <span className="atpl-summary__colon">:</span>
              <FitAmount
                className="atpl-summary__value"
                text={freight}
                preferredPt={9}
                minPt={7.5}
              />
            </div>
            <div className="atpl-summary__row">
              <span className="atpl-summary__label">Packing &amp; Forwarding</span>
              <span className="atpl-summary__colon">:</span>
              <FitAmount
                className="atpl-summary__value"
                text={packing}
                preferredPt={9}
                minPt={7.5}
              />
            </div>
            {gstLabel ? (
              <div className="atpl-summary__row">
                <span className="atpl-summary__label">{gstLabel}</span>
                <span className="atpl-summary__colon">:</span>
                <FitAmount
                  className="atpl-summary__value"
                  text={gst}
                  preferredPt={9}
                  minPt={7.5}
                />
              </div>
            ) : null}
            <GrandTotalRow
              text={grandTotal}
              preferredPt={largeGrand ? GRAND_PREFERRED_PT : 11}
              minPt={largeGrand ? GRAND_MIN_PT : 9}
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
