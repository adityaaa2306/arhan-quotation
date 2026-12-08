import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { COMPANY } from "../../data/company";
import type { QuotationData } from "../../types/quotation";
import { freightSummaryLabel } from "../../data/commercialTerms";
import { formatMoney, type QuotationCurrency } from "../../utils/money";
import {
  computeLines,
  computeTotals,
  hasPricedLines,
  quotationGstLabel,
  quotationHasDiscount,
} from "../../utils/totals";
import { AtplSignOff } from "./Closing";
import { AtplCustomerMeta } from "./CustomerMeta";
import { AtplFooter, japanContact } from "./Footer";
import { AtplGeneralTerms, AtplGeneralTermsMeasure } from "./GeneralTerms";
import { AtplHeader } from "./Header";
import { AtplIntro } from "./Intro";
import { AtplProductTable } from "./ProductTable";
import { AtplCommercialSummary, AtplTermsSummary } from "./TermsSummary";
import { AtplMeasure } from "./AtplMeasure";
import { AtplTitle } from "./Title";

type Props = {
  data: QuotationData;
  compareOverlay?: boolean;
  logoSrc?: string;
  currency?: QuotationCurrency;
};

type PartsPage =
  | { kind: "lines"; start: number; end: number; showIntro: boolean; showTotals: boolean }
  | { kind: "gtc"; start: number; end: number; showHeading: boolean };

function outerHeight(element: Element | null | undefined) {
  if (!(element instanceof HTMLElement)) return 0;
  const style = getComputedStyle(element);
  return (
    element.offsetHeight +
    (Number.parseFloat(style.marginTop) || 0) +
    (Number.parseFloat(style.marginBottom) || 0)
  );
}

function ceil(value: number) {
  return Math.ceil(value);
}

function packParts(metrics: {
  budget: number;
  laterBudget: number;
  intro: number;
  chrome: number;
  tail: number;
  rows: number[];
  gtcTitle: number;
  gtcContinue: number;
  gtcItems: number[];
  gtcGap: number;
  gtcBlock: number;
}): PartsPage[] {
  const pages: PartsPage[] = [];
  const rows = metrics.rows;
  let index = 0;
  let first = true;

  const placeLines = () => {
    if (rows.length === 0) {
      pages.push({ kind: "lines", start: 0, end: 0, showIntro: true, showTotals: true });
      return;
    }
    while (index < rows.length) {
      const budget = first ? metrics.budget : metrics.laterBudget;
      const space = Math.max(1, budget - (first ? metrics.intro : 0) - metrics.chrome);
      const remaining = rows.slice(index).reduce((sum, height) => sum + ceil(height), 0);
      if (remaining + metrics.tail <= space) {
        pages.push({
          kind: "lines",
          start: index,
          end: rows.length,
          showIntro: first,
          showTotals: true,
        });
        return;
      }
      let take = 0;
      let used = 0;
      while (index + take < rows.length) {
        const next = ceil(rows[index + take] ?? 0);
        if (take > 0 && used + next > space) break;
        used += next;
        take += 1;
        if (take === 1 && used > space) break;
      }
      take = Math.max(1, take);
      const end = Math.min(rows.length, index + take);
      const finished = end >= rows.length;
      const totalsFit = finished && used + metrics.tail <= space;
      pages.push({
        kind: "lines",
        start: index,
        end,
        showIntro: first,
        showTotals: totalsFit,
      });
      index = end;
      first = false;
      if (finished && !totalsFit) {
        pages.push({ kind: "lines", start: end, end, showIntro: false, showTotals: true });
        return;
      }
    }
  };

  placeLines();

  if (metrics.gtcItems.length > 0) {
    pages.push({
      kind: "gtc",
      start: 0,
      end: metrics.gtcItems.length,
      showHeading: true,
    });
  }

  return pages;
}

export function AtplPartsDocument({
  data,
  compareOverlay = false,
  logoSrc,
  currency = "INR",
}: Props) {
  const lines = computeLines(data);
  const japan = logoSrc === COMPANY.japanLogoSrc;
  const totals = computeTotals(data, { japan });
  const showFigures =
    hasPricedLines(data) || data.freightAmount !== null || data.packingAmount !== null;
  const measureRef = useRef<HTMLDivElement>(null);
  const [measureTick, setMeasureTick] = useState(0);
  const relocateMeasure = useCallback(() => setMeasureTick((tick) => tick + 1), []);
  const [pages, setPages] = useState<PartsPage[]>([
    { kind: "lines", start: 0, end: lines.length, showIntro: true, showTotals: true },
  ]);
  const gstLabel = japan ? undefined : quotationGstLabel(data, lines);
  const showDiscount = quotationHasDiscount(data);
  const freightLabel = freightSummaryLabel(data.terms.priceBasis, japan);
  const bankChargeText =
    japan && showFigures
      ? totals.bankCharges > 0
        ? formatMoney(totals.bankCharges, currency)
        : "Not applicable"
      : "";

  useLayoutEffect(() => {
    const root = measureRef.current;
    if (!root) return;
    const apply = () => {
      if (window.matchMedia("print").matches) return;
      const page = root.querySelector<HTMLElement>("[data-measure='page']");
      if (!page || page.clientHeight < 400) return;
      const body = root.querySelector<HTMLElement>(".atpl-body");
      const pageStyle = getComputedStyle(page);
      const bodyStyle = body ? getComputedStyle(body) : null;
      const inner =
        page.clientHeight -
        (Number.parseFloat(pageStyle.paddingTop) || 0) -
        (Number.parseFloat(pageStyle.paddingBottom) || 0) -
        (bodyStyle ? Number.parseFloat(bodyStyle.paddingTop) || 0 : 0) -
        (bodyStyle ? Number.parseFloat(bodyStyle.paddingBottom) || 0 : 0);
      const header = outerHeight(root.querySelector("[data-measure='header']"));
      const title = outerHeight(root.querySelector("[data-measure='title']"));
      const footer = outerHeight(root.querySelector("[data-measure='footer']"));
      const spacer = root.querySelector<HTMLElement>("[data-measure='spacer']");
      const spacerMin = spacer ? Number.parseFloat(getComputedStyle(spacer).minHeight) || 0 : 0;
      const continued = outerHeight(root.querySelector("[data-measure='continued']"));
      const budget = Math.floor(inner - header - title - footer - spacerMin - continued);
      const table = root.querySelector<HTMLTableElement>("[data-measure='parts-table']");
      const tableStyle = table ? getComputedStyle(table) : null;
      const thead = table?.querySelector("thead");
      const gtcList = root.querySelector<HTMLElement>("[data-measure='gtc'] .atpl-gterms");
      const gtcGap = gtcList
        ? Number.parseFloat(getComputedStyle(gtcList).rowGap || getComputedStyle(gtcList).gap) || 0
        : 0;
      const next = packParts({
        budget,
        laterBudget: Math.floor(budget - outerHeight(root.querySelector("[data-measure='continue-note']"))),
        intro: outerHeight(root.querySelector("[data-measure='customer-intro']")),
        chrome:
          (thead?.offsetHeight ?? 0) +
          (tableStyle
            ? (Number.parseFloat(tableStyle.marginTop) || 0) +
              (Number.parseFloat(tableStyle.marginBottom) || 0)
            : 0),
        tail:
          outerHeight(root.querySelector("[data-measure='totals']")) +
          outerHeight(root.querySelector("[data-measure='remarks']")),
        rows: [...root.querySelectorAll<HTMLElement>("[data-measure='parts-table'] tbody tr")].map(
          (row) => row.offsetHeight,
        ),
        gtcTitle: outerHeight(root.querySelector("[data-measure='gtc-title']")),
        gtcContinue: outerHeight(root.querySelector("[data-measure='gtc-continue']")),
        gtcItems: [...root.querySelectorAll<HTMLElement>("[data-measure='gtc-item']")].map(
          (item) => item.offsetHeight,
        ),
        gtcGap,
        gtcBlock: outerHeight(gtcList),
      });
      setPages((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next));
    };
    apply();
    const fonts = document.fonts?.ready.then(apply);
    const observer = new ResizeObserver(apply);
    observer.observe(root);
    return () => {
      observer.disconnect();
      void fonts;
    };
  }, [data, lines.length, measureTick]);

  const pageClass = `a4-page atpl-page${japan ? " atpl-page--japan" : " atpl-page--short"}`;

  return (
    <div className="q-document">
      <AtplMeasure rootRef={measureRef} className="q-measure" onRelocate={relocateMeasure}>
        <section className={pageClass} data-measure="page">
          <div data-measure="header">
            <AtplHeader logoSrc={logoSrc} />
          </div>
          <div className="atpl-body">
            <div data-measure="title">
              <AtplTitle isoCode={japan ? undefined : data.isoCode} />
            </div>
            <div data-measure="customer-intro">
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
            <AtplProductTable
              lines={lines}
              currency={currency}
              amount="gross"
              showDiscount={showDiscount}
              measure
            />
            <div data-measure="totals">
              <div className="atpl-balance">
                <AtplTermsSummary terms={data.terms} japan={japan} bankChargeText={bankChargeText} />
                <AtplCommercialSummary
                  totals={totals}
                  hasValues={showFigures}
                  currency={currency}
                  gstLabel={gstLabel}
                  largeGrand={japan}
                  freightLabel={freightLabel}
                  showBankCharges={japan}
                />
              </div>
            </div>
            <div data-measure="remarks">
              <AtplSignOff remarks={data.remarks} />
            </div>
            <p className="atpl-continue" data-measure="continue-note">
              Continuation of Quotation No. {data.quotationNumber || "—"}
            </p>
            <p className="atpl-continued" data-measure="continued">
              Continued on next page
            </p>
            <AtplGeneralTermsMeasure />
            <p className="atpl-gtitle" data-measure="gtc-continue">
              General Terms &amp; Conditions (contd.)
            </p>
            <div className="a4-page__spacer" data-measure="spacer" />
          </div>
          <div data-measure="footer">
            <AtplFooter page={1} pageCount={2} {...japanContact(logoSrc)} />
          </div>
        </section>
      </AtplMeasure>
      {pages.map((plan, index) => {
        const page = index + 1;
        const isLast = page === pages.length;
        return (
          <section
            key={`${plan.kind}-${index}`}
            className={`print-page quotation-page page ${pageClass} page-${page}`}
          >
            {compareOverlay && index === 0 ? (
              <img className="a4-page__overlay" src="/template-atpl-reference.jpg" alt="" aria-hidden="true" />
            ) : null}
            <AtplHeader logoSrc={logoSrc} />
            <div className="atpl-body">
              <div className="atpl-flow">
              <AtplTitle isoCode={japan ? undefined : data.isoCode} />
              {plan.kind === "lines" ? (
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
                  <AtplProductTable
                    lines={lines.slice(plan.start, plan.end)}
                    currency={currency}
                    amount="gross"
                    showDiscount={showDiscount}
                  />
                  {plan.showTotals ? (
                    <>
                      <div className="atpl-balance">
                        <AtplTermsSummary terms={data.terms} japan={japan} bankChargeText={bankChargeText} />
                        <AtplCommercialSummary
                          totals={totals}
                          hasValues={showFigures}
                          currency={currency}
                          gstLabel={gstLabel}
                          largeGrand={japan}
                          freightLabel={freightLabel}
                          showBankCharges={japan}
                        />
                      </div>
                      <AtplSignOff remarks={data.remarks} />
                    </>
                  ) : null}
                </>
              ) : (
                <>
                  <p className="atpl-continue">
                    Continuation of Quotation No. {data.quotationNumber || "—"}
                  </p>
                  <AtplGeneralTerms start={plan.start} end={plan.end} showHeading={plan.showHeading} />
                </>
              )}
              </div>
              {isLast ? null : <p className="atpl-continued">Continued on next page</p>}
              <div className="a4-page__spacer" />
            </div>
            <AtplFooter page={page} pageCount={pages.length} {...japanContact(logoSrc)} />
          </section>
        );
      })}
    </div>
  );
}
