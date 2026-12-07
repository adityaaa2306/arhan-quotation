import { useLayoutEffect, useRef, useState } from "react";
import type { ComputedLine, QuotationData, QuotationTotals } from "../../types/quotation";
import { amountInIndianWords } from "../../utils/money";
import {
  packProductPages,
  plansEqual,
  resolvePageLines,
  type PaginationMetrics,
  type ProductPagePlan,
} from "../../utils/pagination";
import { computeLines, computeTotals, hasPricedLines, quotationGstLabel } from "../../utils/totals";
import { CustomerMeta } from "./CustomerMeta";
import { ModernFooter } from "./Footer";
import { ModernGeneralTerms, ModernGeneralTermsMeasure } from "./GeneralTerms";
import { ModernHeader } from "./Header";
import { ModernIntro } from "./Intro";
import { ModernNotice } from "./Notice";
import { ModernProductTable } from "./ProductTable";
import { TermsSummary } from "./TermsSummary";
import { ModernTitle } from "./Title";

type ModernDocumentProps = {
  data: QuotationData;
  compareOverlay?: boolean;
};

function outerHeight(element: Element | null | undefined) {
  if (!element || !(element instanceof HTMLElement)) return 0;
  const style = getComputedStyle(element);
  return (
    element.offsetHeight +
    (Number.parseFloat(style.marginTop) || 0) +
    (Number.parseFloat(style.marginBottom) || 0)
  );
}

function readMetrics(root: HTMLElement, lineCount: number): PaginationMetrics | null {
  const page = root.querySelector<HTMLElement>("[data-measure='page']");
  if (!page) return null;

  const style = getComputedStyle(page);
  const body = root.querySelector<HTMLElement>(".qm-body");
  const bodyStyle = body ? getComputedStyle(body) : null;
  const innerHeight =
    page.clientHeight -
    (Number.parseFloat(style.paddingTop) || 0) -
    (Number.parseFloat(style.paddingBottom) || 0) -
    (bodyStyle ? Number.parseFloat(bodyStyle.paddingTop) || 0 : 0) -
    (bodyStyle ? Number.parseFloat(bodyStyle.paddingBottom) || 0 : 0);

  const table = root.querySelector<HTMLTableElement>("[data-measure='table'] table");
  const thead = table?.tHead ?? null;
  const itemRows = [...root.querySelectorAll<HTMLTableRowElement>("[data-q-row='item']")];
  const probe = root.querySelector<HTMLTableRowElement>("[data-q-row='probe']");
  const tableStyle = table ? getComputedStyle(table) : null;
  const tableMargin = tableStyle
    ? (Number.parseFloat(tableStyle.marginTop) || 0) +
      (Number.parseFloat(tableStyle.marginBottom) || 0)
    : 0;
  const spacer = root.querySelector<HTMLElement>("[data-measure='spacer']");
  const spacerMin = spacer
    ? Math.max(
        Number.parseFloat(getComputedStyle(spacer).minHeight) || 0,
        (4 * 96) / 25.4,
      )
    : (4 * 96) / 25.4;

  const gtcBlock = root.querySelector<HTMLElement>("[data-measure='gtc']");
  const gtcTitleEl = root.querySelector<HTMLElement>("[data-measure='gtc-title']");
  const gtcBlockTop = gtcBlock
    ? Number.parseFloat(getComputedStyle(gtcBlock).marginTop) || 0
    : 0;
  const gtcList = gtcBlock?.querySelector<HTMLElement>(".qm-gterms");
  const gtcGap = gtcList
    ? Number.parseFloat(getComputedStyle(gtcList).rowGap || getComputedStyle(gtcList).gap) || 0
    : 0;
  const gtcItems = [...root.querySelectorAll<HTMLElement>("[data-measure='gtc-item']")];

  return {
    innerHeight,
    header: outerHeight(root.querySelector("[data-measure='header']")),
    title: outerHeight(root.querySelector("[data-measure='title']")),
    footer: outerHeight(root.querySelector("[data-measure='footer']")),
    customerIntro: outerHeight(root.querySelector("[data-measure='customer-intro']")),
    continueNote: outerHeight(root.querySelector("[data-measure='continue-note']")),
    continuedLabel: outerHeight(root.querySelector("[data-measure='continued']")),
    closing: outerHeight(root.querySelector("[data-measure='closing']")),
    notice: outerHeight(root.querySelector("[data-measure='notice']")),
    spacerMin,
    tableMargin,
    thead: thead?.offsetHeight ?? 0,
    rowHeights: itemRows.slice(0, lineCount).map((row) => row.offsetHeight),
    emptyRowHeight: probe?.offsetHeight || itemRows[0]?.offsetHeight || 24,
    gtcTitle: outerHeight(gtcTitleEl) + gtcBlockTop,
    gtcItemHeights: gtcItems.map((item, index) => {
      const extra = index < gtcItems.length - 1 ? gtcGap : 0;
      return item.offsetHeight + extra;
    }),
  };
}

function KvRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="qm-kv">
      <span className="qm-kv__label">{label}</span>
      <span>:</span>
      <span className="qm-kv__value">{value}</span>
    </div>
  );
}

function ClosingBlock({
  data,
  totals,
  hasValues,
  gstLabel,
}: {
  data: QuotationData;
  totals: QuotationTotals;
  hasValues: boolean;
  gstLabel: string;
}) {
  return (
    <>
      <TermsSummary
        terms={data.terms}
        totals={totals}
        hasValues={hasValues}
        gstLabel={gstLabel}
      />
      <KvRow
        label="Amount In Words"
        value={hasValues ? amountInIndianWords(totals.grandTotal) : ""}
      />
      <KvRow label="Remarks" value={data.remarks} />
    </>
  );
}

function ProductPage({
  data,
  lines,
  role,
  page,
  pageCount,
  totals,
  hasValues,
  gstLabel,
  compareOverlay,
  gtcStart = 0,
  gtcEnd = 0,
  showGtcHeading = false,
  showNotice = false,
}: {
  data: QuotationData;
  lines: ComputedLine[];
  role: ProductPagePlan["role"];
  page: number;
  pageCount: number;
  totals: QuotationTotals;
  hasValues: boolean;
  gstLabel: string;
  compareOverlay?: boolean;
  gtcStart?: number;
  gtcEnd?: number;
  showGtcHeading?: boolean;
  showNotice?: boolean;
}) {
  const showCustomer = role === "short" || role === "start";
  const showClose = role === "short" || role === "close";
  const hasGtc = gtcEnd > gtcStart || showGtcHeading;
  const showContinueNote = !showCustomer && (lines.length > 0 || hasGtc);
  const isLast = page === pageCount;

  return (
    <section className={`print-page quotation-page page a4-page qm-page page-${page}`}>
      {compareOverlay && page === 1 ? (
        <img
          className="a4-page__overlay"
          src="/template-modern-reference.jpg"
          alt=""
          aria-hidden="true"
        />
      ) : null}

      <ModernHeader
        quotationNumber={data.quotationNumber}
        revision={data.revision}
        date={data.date}
        reference={data.reference}
        preparedBy={data.preparedBy}
      />

      <div className="qm-body">
        <ModernTitle isoCode={data.isoCode} page={page} pageCount={pageCount} />

        {showCustomer ? (
          <>
            <CustomerMeta customer={data.customer} />
            <ModernIntro />
          </>
        ) : showContinueNote ? (
          <p className="qm-continue-note">
            Continuation of Quotation No. {data.quotationNumber || "—"}
          </p>
        ) : null}

        {lines.length > 0 ? <ModernProductTable lines={lines} /> : null}

        {showClose ? (
          <ClosingBlock
            data={data}
            totals={totals}
            hasValues={hasValues}
            gstLabel={gstLabel}
          />
        ) : null}

        {hasGtc ? (
          <ModernGeneralTerms
            start={gtcStart}
            end={gtcEnd}
            showHeading={showGtcHeading}
          />
        ) : null}

        {isLast ? null : <p className="qm-continued">Continued on next page</p>}
        <div className="a4-page__spacer" />
        {showNotice ? <ModernNotice /> : null}
      </div>

      <ModernFooter />
    </section>
  );
}

function PaginationMeasure({
  data,
  lines,
  totals,
  hasValues,
  gstLabel,
}: {
  data: QuotationData;
  lines: ComputedLine[];
  totals: QuotationTotals;
  hasValues: boolean;
  gstLabel: string;
}) {
  return (
    <div className="q-measure" aria-hidden="true">
      <section className="a4-page qm-page" data-measure="page">
        <div className="qm-measure-slot" data-measure="header">
          <ModernHeader
            quotationNumber={data.quotationNumber}
            revision={data.revision}
            date={data.date}
            reference={data.reference}
            preparedBy={data.preparedBy}
          />
        </div>
        <div className="qm-body">
          <div className="qm-measure-slot" data-measure="title">
            <ModernTitle isoCode={data.isoCode} page={1} pageCount={2} />
          </div>
          <div className="qm-measure-slot" data-measure="customer-intro">
            <CustomerMeta customer={data.customer} />
            <ModernIntro />
          </div>
          <p className="qm-continue-note" data-measure="continue-note">
            Continuation of Quotation No. {data.quotationNumber || "—"}
          </p>
          <div className="qm-measure-slot" data-measure="table">
            <ModernProductTable lines={lines} probeEmpty />
          </div>
          <p className="qm-continued" data-measure="continued">
            Continued on next page
          </p>
          <div className="qm-measure-slot" data-measure="closing">
            <ClosingBlock
              data={data}
              totals={totals}
              hasValues={hasValues}
              gstLabel={gstLabel}
            />
          </div>
          <ModernGeneralTermsMeasure />
          <div className="a4-page__spacer" data-measure="spacer" />
          <div className="qm-measure-slot" data-measure="notice">
            <ModernNotice />
          </div>
        </div>
        <div className="qm-measure-slot" data-measure="footer">
          <ModernFooter />
        </div>
      </section>
    </div>
  );
}

export function ModernDocument({
  data,
  compareOverlay = false,
}: ModernDocumentProps) {
  const computed = computeLines(data);
  const totals = computeTotals(data);
  const hasValues =
    hasPricedLines(data) || data.freightAmount !== null || data.packingAmount !== null;
  const gstLabel = quotationGstLabel(data, computed);
  const measureRef = useRef<HTMLDivElement>(null);
  const [plan, setPlan] = useState<ProductPagePlan[]>([
    { role: "short", start: 0, end: computed.length, padTo: 9 },
  ]);

  useLayoutEffect(() => {
    const root = measureRef.current;
    if (!root) return;

    const apply = () => {
      if (window.matchMedia("print").matches) return;
      const metrics = readMetrics(root, computed.length);
      if (!metrics || metrics.innerHeight < 400) return;
      if (computed.length > 0 && metrics.rowHeights.length !== computed.length) return;
      const next = packProductPages(computed.length, metrics);
      setPlan((current) => (plansEqual(current, next) ? current : next));
    };

    apply();
    const fonts = document.fonts?.ready.then(apply);
    const observer = new ResizeObserver(apply);
    observer.observe(root);
    const page = root.querySelector("[data-measure='page']");
    if (page) observer.observe(page);
    return () => {
      observer.disconnect();
      void fonts;
    };
  }, [data, computed.length]);

  const pageCount = Math.max(plan.length, 1);

  return (
    <div className="q-document">
      <div ref={measureRef}>
        <PaginationMeasure
          data={data}
          lines={computed}
          totals={totals}
          hasValues={hasValues}
          gstLabel={gstLabel}
        />
      </div>

      {plan.map((pagePlan, index) => (
        <ProductPage
          key={`${pagePlan.role}-${pagePlan.start}-${pagePlan.end}-${pagePlan.gtcStart ?? 0}-${index}`}
          data={data}
          lines={resolvePageLines(computed, pagePlan)}
          role={pagePlan.role}
          page={index + 1}
          pageCount={pageCount}
          totals={totals}
          hasValues={hasValues}
          gstLabel={gstLabel}
          compareOverlay={compareOverlay}
          gtcStart={pagePlan.gtcStart ?? 0}
          gtcEnd={pagePlan.gtcEnd ?? 0}
          showGtcHeading={pagePlan.showGtcHeading ?? false}
          showNotice={pagePlan.showNotice ?? index === plan.length - 1}
        />
      ))}
    </div>
  );
}
