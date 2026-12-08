import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { COMPANY } from "../../data/company";
import type { QuotationData } from "../../types/quotation";
import {
  packQuotePages,
  quotePlansEqual,
  type AnnexurePageMetrics,
  type QuotePagePlan,
} from "../../utils/annexurePagination";
import { freightSummaryLabel } from "../../data/commercialTerms";
import { formatMoney, type QuotationCurrency } from "../../utils/money";
import {
  computeAnnexures,
  computeLines,
  computeTotals,
  hasPricedLines,
  quotationGstLabel,
  quotationHasDiscount,
  type ComputedAnnexure,
} from "../../utils/totals";
import { AtplSignOff } from "./Closing";
import { AtplCustomerMeta } from "./CustomerMeta";
import { AtplFooter, japanContact } from "./Footer";
import { AtplGeneralTerms, AtplGeneralTermsMeasure } from "./GeneralTerms";
import { AtplHeader } from "./Header";
import { AtplIntro } from "./Intro";
import { AtplMeasure } from "./AtplMeasure";
import { AtplPartsDocument } from "./AtplPartsDocument";
import { AtplProductTable } from "./ProductTable";
import { AtplTermsSummary, AtplCommercialSummary } from "./TermsSummary";
import { AtplTitle } from "./Title";

type AtplDocumentProps = {
  data: QuotationData;
  compareOverlay?: boolean;
  logoSrc?: string;
  currency?: QuotationCurrency;
  partsTable?: boolean;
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

function groupedHeights(root: HTMLElement, attribute: string, count: number) {
  return Array.from({ length: count }, (_, index) =>
    [...root.querySelectorAll<HTMLElement>(`[${attribute}="${index}"]`)].map(
      (row) => row.offsetHeight,
    ),
  );
}

function readMetrics(root: HTMLElement, annexureCount: number): AnnexurePageMetrics | null {
  const page = root.querySelector<HTMLElement>("[data-measure='page']");
  if (!page) return null;
  const style = getComputedStyle(page);
  const body = root.querySelector<HTMLElement>(".atpl-body");
  const bodyStyle = body ? getComputedStyle(body) : null;
  const innerHeight =
    page.clientHeight -
    (Number.parseFloat(style.paddingTop) || 0) -
    (Number.parseFloat(style.paddingBottom) || 0) -
    (bodyStyle ? Number.parseFloat(bodyStyle.paddingTop) || 0 : 0) -
    (bodyStyle ? Number.parseFloat(bodyStyle.paddingBottom) || 0 : 0);
  const summaryTable = root.querySelector<HTMLTableElement>("[data-measure='summary-table']");
  const annexTable =
    root.querySelector<HTMLElement>("[data-annex-head]")?.closest("table") ?? null;
  const tableStyle = annexTable ? getComputedStyle(annexTable) : null;
  const summaryStyle = summaryTable ? getComputedStyle(summaryTable) : null;
  const summaryMargin = summaryStyle
    ? (Number.parseFloat(summaryStyle.marginTop) || 0) +
      (Number.parseFloat(summaryStyle.marginBottom) || 0)
    : 0;
  const gtcList = root.querySelector<HTMLElement>("[data-measure='gtc'] .atpl-gterms");
  const gtcGap = gtcList
    ? Number.parseFloat(getComputedStyle(gtcList).rowGap || getComputedStyle(gtcList).gap) || 0
    : 0;
  const spacer = root.querySelector<HTMLElement>("[data-measure='spacer']");

  return {
    innerHeight,
    header: outerHeight(root.querySelector("[data-measure='header']")),
    title: outerHeight(root.querySelector("[data-measure='title']")),
    footer: outerHeight(root.querySelector("[data-measure='footer']")),
    spacerMin: spacer
      ? Math.max(Number.parseFloat(getComputedStyle(spacer).minHeight) || 0, (1.4 * 96) / 25.4)
      : (1.4 * 96) / 25.4,
    continuedLabel: outerHeight(root.querySelector("[data-measure='continued']")),
    continueNote: outerHeight(root.querySelector("[data-measure='continue-note']")),
    customerIntro: outerHeight(root.querySelector("[data-measure='customer-intro']")),
    terms: outerHeight(root.querySelector("[data-measure='terms']")),
    summaryHead: (summaryTable?.tHead?.offsetHeight ?? 0) + summaryMargin,
    summaryRowHeights: [...root.querySelectorAll<HTMLElement>("[data-summary-row]")].map(
      (row) => row.offsetHeight,
    ),
    totals: outerHeight(root.querySelector("[data-measure='totals']")),
    remarks: outerHeight(root.querySelector("[data-measure='remarks']")),
    thead: annexTable?.tHead?.offsetHeight ?? 0,
    tableMargin: tableStyle
      ? (Number.parseFloat(tableStyle.marginTop) || 0) +
        (Number.parseFloat(tableStyle.marginBottom) || 0)
      : 0,
    headingHeights: groupedHeights(root, "data-annex-head", annexureCount).map(
      (rows) => rows[0] ?? 0,
    ),
    continueHeights: Array.from({ length: annexureCount }, (_, index) =>
      outerHeight(root.querySelector(`[data-annex-continue="${index}"]`)),
    ),
    subtotalHeights: groupedHeights(root, "data-annex-sub", annexureCount).map(
      (rows) => rows[0] ?? 0,
    ),
    rowHeights: groupedHeights(root, "data-annex-line", annexureCount),
    gtcTitle: outerHeight(root.querySelector("[data-measure='gtc-title']")),
    gtcContinueTitle: outerHeight(root.querySelector("[data-measure='gtc-continue']")),
    gtcItemHeights: [...root.querySelectorAll<HTMLElement>("[data-measure='gtc-item']")].map(
      (item) => item.offsetHeight,
    ),
    gtcGap,
    gtcBlock: outerHeight(gtcList),
  };
}

function moneyText(amount: number, show: boolean, currency: QuotationCurrency) {
  return show ? formatMoney(amount, currency) : "";
}

type SummaryRow = {
  id: string;
  code: string;
  description: string;
  quantity: string;
  unitPrice: string;
  totalPrice: string;
};

function annexureQuantity(annexure: ComputedAnnexure) {
  let total = 0;
  let any = false;
  for (const line of annexure.lines) {
    if (line.quantity === null || line.quantity === undefined) continue;
    any = true;
    total += Number(line.quantity);
  }
  if (!any) return "";
  return Number.isInteger(total) ? String(total) : String(total);
}

function annexureUnitPrice(
  annexure: ComputedAnnexure,
  show: boolean,
  currency: QuotationCurrency,
) {
  if (!show) return "";
  const prices = annexure.lines
    .filter((line) => line.discountedPrice !== null && line.quantity)
    .map((line) => line.discountedPrice as number);
  if (prices.length === 0) return "";
  const first = prices[0];
  const same = prices.every((price) => Math.abs(price - first) < 0.005);
  return same ? formatMoney(first, currency) : "";
}

function annexureSerial(code: string) {
  const letter = code.trim().toUpperCase();
  if (letter.length !== 1) return "";
  const index = letter.charCodeAt(0) - 65;
  if (index < 0 || index > 3) return "";
  return String(index + 1);
}

const SUMMARY_TABLE_ROWS = 11;

function padSummaryRows(rows: SummaryRow[]): SummaryRow[] {
  if (rows.length >= SUMMARY_TABLE_ROWS) return rows;
  return [
    ...rows,
    ...Array.from({ length: SUMMARY_TABLE_ROWS - rows.length }, (_, index) => ({
      id: `summary-blank-${index}`,
      code: "",
      description: "",
      quantity: "",
      unitPrice: "",
      totalPrice: "",
    })),
  ];
}

function AnnexureSummaryTable({
  rows,
  currency,
  measure = false,
}: {
  rows: SummaryRow[];
  currency: QuotationCurrency;
  measure?: boolean;
}) {
  return (
    <table
      className="atpl-table atpl-annex-summary"
      data-measure={measure ? "summary-table" : undefined}
    >
      <colgroup>
        <col className="col-code" />
        <col />
        <col className="col-qty" />
        <col className="col-unit" />
        <col className="col-total" />
      </colgroup>
      <thead>
        <tr>
          <th>Sr. No.</th>
          <th>Description</th>
          <th>Quantity</th>
          <th>Unit Price ({currency})</th>
          <th>Total Price ({currency})</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} data-summary-row={measure ? "" : undefined}>
            <td className="center">{row.code}</td>
            <td>{row.description}</td>
            <td className="center">{row.quantity}</td>
            <td className="money">{row.unitPrice}</td>
            <td className="money">{row.totalPrice}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function TermsAndSummary({
  data,
  totals,
  showFigures,
  currency,
  gstLabel,
  japan = false,
}: {
  data: QuotationData;
  totals: ReturnType<typeof computeTotals>;
  showFigures: boolean;
  currency: QuotationCurrency;
  gstLabel?: string;
  japan?: boolean;
}) {
  return (
    <div className="atpl-balance">
      <AtplTermsSummary
        terms={data.terms}
        japan={japan}
        bankChargeText={
          japan && showFigures
            ? totals.bankCharges > 0
              ? formatMoney(totals.bankCharges, currency)
              : "Not applicable"
            : ""
        }
      />
      <AtplCommercialSummary
        totals={totals}
        hasValues={showFigures}
        currency={currency}
        gstLabel={gstLabel}
        freightLabel={freightSummaryLabel(data.terms.priceBasis, japan)}
        showBankCharges={japan}
      />
    </div>
  );
}

function continuation(code: string, description: string) {
  const text = description.trim();
  return text ? `Annexure ${code} — ${text} (continued)` : `Annexure ${code} (continued)`;
}

export function AtplDocument(props: AtplDocumentProps) {
  if (props.partsTable) return <AtplPartsDocument {...props} />;
  return <AtplAnnexureDocument {...props} />;
}

function AtplAnnexureDocument({
  data,
  compareOverlay = false,
  logoSrc,
  currency = "INR",
}: AtplDocumentProps) {
  const annexures = computeAnnexures(data);
  const japan = logoSrc === COMPANY.japanLogoSrc;
  const totals = computeTotals(data, { japan });
  const showFigures =
    hasPricedLines(data) || data.freightAmount !== null || data.packingAmount !== null;
  const gstLabel =
    logoSrc === COMPANY.japanLogoSrc ? undefined : quotationGstLabel(data, computeLines(data));
  const showDiscount = quotationHasDiscount(data);
  const measureRef = useRef<HTMLDivElement>(null);
  const [measureTick, setMeasureTick] = useState(0);
  const relocateMeasure = useCallback(() => setMeasureTick((tick) => tick + 1), []);
  const [plan, setPlan] = useState<QuotePagePlan[]>([
    { kind: "summary", rowStart: 0, rowEnd: annexures.length, showIntro: true, showTotals: true },
  ]);

  useLayoutEffect(() => {
    const root = measureRef.current;
    if (!root) return;
    const apply = () => {
      if (window.matchMedia("print").matches) return;
      const metrics = readMetrics(root, annexures.length);
      if (!metrics || metrics.innerHeight < 400) return;
      const next = packQuotePages(metrics);
      setPlan((current) => (quotePlansEqual(current, next) ? current : next));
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
  }, [data, annexures.length, measureTick]);

  const summaryRows = padSummaryRows([
    {
      id: "quotation-summary",
      code: "",
      description: data.customer.subject.trim(),
      quantity: "",
      unitPrice: "",
      totalPrice: "",
    },
    ...annexures.map((annexure) => ({
      id: annexure.id,
      code: annexureSerial(annexure.code),
      description: annexure.description,
      quantity: annexureQuantity(annexure),
      unitPrice: annexureUnitPrice(annexure, showFigures, currency),
      totalPrice: moneyText(annexure.subtotal, showFigures, currency),
    })),
  ]);

  return (
    <div className="q-document">
      <AtplMeasure rootRef={measureRef} className="q-measure-host" onRelocate={relocateMeasure}>
        <MeasureSheet
          data={data}
          annexures={annexures}
          totals={totals}
          showFigures={showFigures}
          currency={currency}
          logoSrc={logoSrc}
          summaryRows={summaryRows}
          gstLabel={gstLabel}
          showDiscount={showDiscount}
        />
      </AtplMeasure>
      {plan.map((pagePlan, index) => (
        <QuoteSheet
          key={`${pagePlan.kind}-${index}`}
          plan={pagePlan}
          data={data}
          annexures={annexures}
          summaryRows={summaryRows}
          totals={totals}
          showFigures={showFigures}
          currency={currency}
          logoSrc={logoSrc}
          gstLabel={gstLabel}
          showDiscount={showDiscount}
          page={index + 1}
          pageCount={plan.length}
          compareOverlay={compareOverlay && index === 0}
        />
      ))}
    </div>
  );
}

function MeasureSheet({
  data,
  annexures,
  totals,
  showFigures,
  currency,
  logoSrc,
  summaryRows,
  gstLabel,
  showDiscount,
}: {
  data: QuotationData;
  annexures: ComputedAnnexure[];
  totals: ReturnType<typeof computeTotals>;
  showFigures: boolean;
  currency: QuotationCurrency;
  logoSrc?: string;
  summaryRows: SummaryRow[];
  gstLabel?: string;
  showDiscount: boolean;
}) {
  return (
    <div className="q-measure" aria-hidden="true">
      <section
        className={`a4-page atpl-page atpl-page--long${logoSrc === COMPANY.japanLogoSrc ? " atpl-page--japan" : ""}`}
        data-measure="page"
      >
        <div className="atpl-measure-slot" data-measure="header">
          <AtplHeader logoSrc={logoSrc} />
        </div>
        <div className="atpl-body">
          <div className="atpl-measure-slot" data-measure="title">
            <AtplTitle isoCode={logoSrc === COMPANY.japanLogoSrc ? undefined : data.isoCode} />
          </div>
          <div className="atpl-measure-slot" data-measure="customer-intro">
            <AtplCustomerMeta
              customer={data.customer}
              quotationNumber={data.quotationNumber}
              revision={data.revision}
              date={data.date}
              reference={data.reference}
              preparedBy={data.preparedBy}
            />
            <AtplIntro />
          </div>
          <AnnexureSummaryTable rows={summaryRows} currency={currency} measure />
          <div className="atpl-measure-slot" data-measure="totals">
            <TermsAndSummary
              data={data}
              totals={totals}
              showFigures={showFigures}
              currency={currency}
              gstLabel={gstLabel}
              japan={logoSrc === COMPANY.japanLogoSrc}
            />
          </div>
          <div className="atpl-measure-slot" data-measure="remarks">
            <AtplSignOff remarks={data.remarks} />
          </div>
          <p className="atpl-continue" data-measure="continue-note">
            Continuation of Quotation No. {data.quotationNumber || "—"}
          </p>
          {annexures.map((annexure, index) => (
            <p
              key={annexure.id}
              className="atpl-annex-continue"
              data-annex-continue={index}
            >
              {continuation(annexure.code, annexure.description)}
            </p>
          ))}
          {annexures.map((annexure, index) => (
            <AtplProductTable
              key={annexure.id}
              lines={annexure.lines}
              currency={currency}
              showDiscount={showDiscount}
              measureIndex={index}
              heading={{ code: annexure.code, description: annexure.description }}
              subtotal={{
                code: annexure.code,
                text: moneyText(annexure.subtotal, showFigures, currency),
              }}
            />
          ))}
          <p className="atpl-continued" data-measure="continued">
            Continued on next page
          </p>
          <AtplGeneralTermsMeasure />
          <p className="atpl-gtitle" data-measure="gtc-continue">
            General Terms &amp; Conditions (contd.)
          </p>
          <div className="a4-page__spacer" data-measure="spacer" />
        </div>
        <div className="atpl-measure-slot" data-measure="footer">
          <AtplFooter page={1} pageCount={2} {...japanContact(logoSrc)} />
        </div>
      </section>
    </div>
  );
}

function QuoteSheet({
  plan,
  data,
  annexures,
  summaryRows,
  totals,
  showFigures,
  currency,
  logoSrc,
  gstLabel,
  showDiscount,
  page,
  pageCount,
  compareOverlay,
}: {
  plan: QuotePagePlan;
  data: QuotationData;
  annexures: ComputedAnnexure[];
  summaryRows: SummaryRow[];
  totals: ReturnType<typeof computeTotals>;
  showFigures: boolean;
  currency: QuotationCurrency;
  logoSrc?: string;
  gstLabel?: string;
  showDiscount: boolean;
  page: number;
  pageCount: number;
  compareOverlay: boolean;
}) {
  const isLast = page === pageCount;
  return (
    <section
      className={`print-page quotation-page page a4-page atpl-page atpl-page--long page-${page}${
        logoSrc === COMPANY.japanLogoSrc ? " atpl-page--japan" : ""
      }`}
    >
      {compareOverlay ? (
        <img
          className="a4-page__overlay"
          src="/template-atpl-reference.jpg"
          alt=""
          aria-hidden="true"
        />
      ) : null}
      <AtplHeader logoSrc={logoSrc} />
      <div className="atpl-body">
        <div className="atpl-flow">
        <AtplTitle isoCode={logoSrc === COMPANY.japanLogoSrc ? undefined : data.isoCode} />
        {plan.kind === "summary" ? (
          <SummaryBody
            plan={plan}
            data={data}
            summaryRows={summaryRows}
            totals={totals}
            showFigures={showFigures}
            currency={currency}
            gstLabel={gstLabel}
            japan={logoSrc === COMPANY.japanLogoSrc}
          />
        ) : null}
        {plan.kind === "detail" ? (
          <>
            <p className="atpl-continue">
              Continuation of Quotation No. {data.quotationNumber || "—"}
            </p>
            {plan.blocks.map((block) => {
              const annexure = annexures[block.annexureIndex];
              if (!annexure) return null;
              return (
                <div key={`${annexure.id}-${block.lineStart}-${block.showSubtotal}`}>
                  {block.continued ? (
                    <p className="atpl-annex-continue">
                      {continuation(annexure.code, annexure.description)}
                    </p>
                  ) : null}
                  <AtplProductTable
                    lines={annexure.lines.slice(block.lineStart, block.lineEnd)}
                    currency={currency}
                    showDiscount={showDiscount}
                    heading={
                      block.showHeading
                        ? { code: annexure.code, description: annexure.description }
                        : null
                    }
                    subtotal={
                      block.showSubtotal
                        ? {
                            code: annexure.code,
                            text: moneyText(annexure.subtotal, showFigures, currency),
                          }
                        : null
                    }
                  />
                </div>
              );
            })}
            {plan.gtcEnd > plan.gtcStart ? (
              <AtplGeneralTerms
                start={plan.gtcStart}
                end={plan.gtcEnd}
                showHeading={plan.showGtcHeading}
              />
            ) : null}
          </>
        ) : null}
        {plan.kind === "gtc" ? (
          <>
            <p className="atpl-continue">
              Continuation of Quotation No. {data.quotationNumber || "—"}
            </p>
            <AtplGeneralTerms
              start={plan.gtcStart}
              end={plan.gtcEnd}
              showHeading={plan.showHeading}
            />
          </>
        ) : null}
        </div>
        {isLast ? null : <p className="atpl-continued">Continued on next page</p>}
        <div className="a4-page__spacer" />
      </div>
      <AtplFooter page={page} pageCount={pageCount} {...japanContact(logoSrc)} />
    </section>
  );
}

function SummaryBody({
  plan,
  data,
  summaryRows,
  totals,
  showFigures,
  currency,
  gstLabel,
  japan = false,
}: {
  plan: Extract<QuotePagePlan, { kind: "summary" }>;
  data: QuotationData;
  summaryRows: SummaryRow[];
  totals: ReturnType<typeof computeTotals>;
  showFigures: boolean;
  currency: QuotationCurrency;
  gstLabel?: string;
  japan?: boolean;
}) {
  return (
    <>
      {plan.showIntro ? (
        <>
          <AtplCustomerMeta
            customer={data.customer}
            quotationNumber={data.quotationNumber}
            revision={data.revision}
            date={data.date}
            reference={data.reference}
            preparedBy={data.preparedBy}
          />
          <AtplIntro />
        </>
      ) : (
        <p className="atpl-continue">
          Continuation of Quotation No. {data.quotationNumber || "—"}
        </p>
      )}
      <AnnexureSummaryTable
        rows={summaryRows.slice(plan.rowStart, plan.rowEnd)}
        currency={currency}
      />
      {plan.showTotals ? (
        <>
          <TermsAndSummary
            data={data}
            totals={totals}
            showFigures={showFigures}
            currency={currency}
            gstLabel={gstLabel}
            japan={japan}
          />
          <AtplSignOff remarks={data.remarks} />
        </>
      ) : null}
    </>
  );
}
