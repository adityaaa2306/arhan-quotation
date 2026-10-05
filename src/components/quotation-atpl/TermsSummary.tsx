import { useLayoutEffect, useRef, useState } from "react";
import type { CommercialTerms, QuotationTotals } from "../../types/quotation";
import { amountInIndianWords, formatINRCurrency } from "../../utils/money";
import { FitAmount, fitPtForWidth } from "./FitAmount";

const TERM_ROWS: { key: keyof CommercialTerms; label: string }[] = [
  { key: "deliverySchedule", label: "Delivery Schedule" },
  { key: "paymentTerms", label: "Payment Terms" },
  { key: "freightInsurance", label: "Freight" },
  { key: "packingForwarding", label: "Packaging" },
  { key: "validity", label: "Validity" },
  { key: "scopeOfSupply", label: "Scope of Supply" },
];

const GRAND_PREFERRED_PT = 13.5;
const GRAND_MIN_PT = 10.5;

type Props = {
  terms: CommercialTerms;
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

function GrandTotalRow({ text }: { text: string }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const [fontPt, setFontPt] = useState(GRAND_PREFERRED_PT);
  const [stacked, setStacked] = useState(false);

  useLayoutEffect(() => {
    const row = rowRef.current;
    const probe = probeRef.current;
    if (!row || !probe) return;

    const fit = () => {
      if (!text || row.clientWidth < 2) {
        setFontPt(GRAND_PREFERRED_PT);
        setStacked(false);
        return;
      }

      const measure = (pt: number) => {
        probe.style.fontSize = `${pt}pt`;
        return probe.scrollWidth;
      };

      const style = getComputedStyle(row);
      const pad =
        (Number.parseFloat(style.paddingLeft) || 0) +
        (Number.parseFloat(style.paddingRight) || 0);
      const sample = row.parentElement?.querySelector(".atpl-summary__value");
      const oneLine =
        sample instanceof HTMLElement && sample.clientWidth > 2
          ? sample.clientWidth
          : amountColumnWidth(row);
      const fullWidth = Math.max(0, row.clientWidth - pad);

      const inline = fitPtForWidth(
        measure,
        oneLine,
        GRAND_PREFERRED_PT,
        GRAND_MIN_PT,
      );

      if (!inline.overflow) {
        setFontPt(inline.size);
        setStacked(false);
        return;
      }

      const stackedFit = fitPtForWidth(
        measure,
        fullWidth,
        GRAND_PREFERRED_PT,
        GRAND_MIN_PT,
      );
      setFontPt(stackedFit.size);
      setStacked(true);
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(row);
    return () => observer.disconnect();
  }, [text]);

  return (
    <div
      ref={rowRef}
      className={
        stacked ? "atpl-summary__grand atpl-summary__grand--stack" : "atpl-summary__grand"
      }
    >
      <span className="atpl-summary__label">Grand Total</span>
      <span>:</span>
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

export function AtplTermsSummary({ terms }: Props) {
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
            {TERM_ROWS.map((row, index) => (
              <tr
                key={row.key}
                className={index === TERM_ROWS.length - 1 ? "atpl-panel__scope" : undefined}
              >
                <th scope="row">
                  {index + 1}. {row.label}
                </th>
                <td className="atpl-panel__colon">:</td>
                <td>{terms[row.key]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <aside className="atpl-sign">
        <span className="atpl-sign__line" />
        <p>Authorized Signatory</p>
      </aside>
    </div>
  );
}

export function AtplCommercialSummary({
  totals,
  hasValues,
  gstLabel,
}: {
  totals: QuotationTotals;
  hasValues: boolean;
  gstLabel: string;
}) {
  const subTotal = hasValues ? formatINRCurrency(totals.subTotal) : "";
  const gstAmount = hasValues ? formatINRCurrency(totals.gstAmount) : "";
  const roundOff = hasValues ? formatINRCurrency(totals.roundOff) : "";
  const grandTotal = hasValues ? formatINRCurrency(totals.grandTotal) : "";
  const words = hasValues
    ? amountInIndianWords(totals.grandTotal, { rupeesPosition: "after" })
    : "";

  return (
    <div className="atpl-summary-sign">
      <section className="atpl-block">
        <div className="atpl-label atpl-label--cut">COMMERCIAL SUMMARY</div>
        <div className="atpl-summary-table">
          <div className="atpl-summary__nums">
            <div className="atpl-summary__row">
              <span className="atpl-summary__label">Sub Total</span>
              <span>:</span>
              <FitAmount
                className="atpl-summary__value"
                text={subTotal}
                preferredPt={9}
                minPt={7.5}
              />
            </div>
            <div className="atpl-summary__row">
              <span className="atpl-summary__label">{gstLabel}</span>
              <span>:</span>
              <FitAmount
                className="atpl-summary__value"
                text={gstAmount}
                preferredPt={9}
                minPt={7.5}
              />
            </div>
            <div className="atpl-summary__row">
              <span className="atpl-summary__label">Round Off</span>
              <span>:</span>
              <FitAmount
                className="atpl-summary__value"
                text={roundOff}
                preferredPt={9}
                minPt={7.5}
              />
            </div>
            <GrandTotalRow text={grandTotal} />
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
