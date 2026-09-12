import type { ComputedLine } from "../types/quotation";
import { MIN_BODY_ROWS, paddedLines } from "./totals";

export type ProductPageRole = "short" | "start" | "middle" | "close" | "gtc";

export type ProductPagePlan = {
  role: ProductPageRole;
  start: number;
  end: number;
  padTo?: number;
  gtcStart?: number;
  gtcEnd?: number;
  showGtcHeading?: boolean;
  showNotice?: boolean;
};

export type PaginationMetrics = {
  innerHeight: number;
  header: number;
  title: number;
  footer: number;
  customerIntro: number;
  continueNote: number;
  continuedLabel: number;
  closing: number;
  notice: number;
  spacerMin: number;
  tableMargin: number;
  thead: number;
  rowHeights: number[];
  emptyRowHeight: number;
  gtcTitle: number;
  gtcItemHeights: number[];
};

function ceil(n: number) {
  return Math.max(0, Math.ceil(n));
}

function sumRange(values: number[], start: number, end: number) {
  let total = 0;
  for (let i = start; i < end; i++) total += values[i] ?? 0;
  return total;
}

function tableChrome(metrics: PaginationMetrics) {
  return ceil(metrics.tableMargin + metrics.thead);
}

function gtcMinimum(metrics: PaginationMetrics) {
  return ceil(metrics.gtcTitle) + ceil(metrics.gtcItemHeights[0] ?? 0);
}

function takeForward(
  heights: number[],
  start: number,
  budget: number,
  chrome: number,
  forceOne = true,
): number {
  if (start >= heights.length) return 0;
  let used = chrome;
  let count = 0;
  for (let i = start; i < heights.length; i++) {
    const next = ceil(heights[i]);
    if (count > 0 && used + next > budget) break;
    if (count === 0 && used + next > budget) break;
    used += next;
    count += 1;
  }
  if (forceOne && count === 0 && start < heights.length) return 1;
  return count;
}

function remainingBudget(metrics: PaginationMetrics, parts: number[]) {
  return Math.floor(metrics.innerHeight - parts.reduce((sum, n) => sum + ceil(n), 0));
}

function tableHeight(
  metrics: PaginationMetrics,
  start: number,
  end: number,
  padTo?: number,
) {
  const real = Math.max(0, end - start);
  const totalRows = Math.max(real, padTo ?? real);
  if (totalRows <= 0) return 0;
  const blanks = Math.max(0, totalRows - real);
  return (
    tableChrome(metrics) +
    sumRange(metrics.rowHeights, start, end) +
    blanks * ceil(metrics.emptyRowHeight)
  );
}

export function plansEqual(a: ProductPagePlan[], b: ProductPagePlan[]) {
  if (a.length !== b.length) return false;
  return a.every(
    (page, index) =>
      page.role === b[index].role &&
      page.start === b[index].start &&
      page.end === b[index].end &&
      page.padTo === b[index].padTo &&
      page.gtcStart === b[index].gtcStart &&
      page.gtcEnd === b[index].gtcEnd &&
      page.showGtcHeading === b[index].showGtcHeading &&
      page.showNotice === b[index].showNotice,
  );
}

export function resolvePageLines(
  lines: ComputedLine[],
  plan: ProductPagePlan,
): ComputedLine[] {
  const slice = lines.slice(plan.start, plan.end);
  if (plan.role === "short") {
    return paddedLines(slice, plan.padTo ?? Math.max(slice.length, MIN_BODY_ROWS));
  }
  return slice;
}

function leftoverOnPage(
  page: ProductPagePlan,
  metrics: PaginationMetrics,
  withNotice: boolean,
) {
  const parts = [
    metrics.header,
    metrics.title,
    metrics.footer,
    metrics.spacerMin,
  ];
  if (withNotice) parts.push(metrics.notice);
  if (page.role === "short" || page.role === "start") {
    parts.push(metrics.customerIntro);
  } else {
    parts.push(metrics.continueNote);
  }
  if (page.role === "start" || page.role === "middle") {
    parts.push(metrics.continuedLabel);
  }
  if (page.role === "short" || page.role === "close") {
    parts.push(metrics.closing);
  }
  const rows = tableHeight(metrics, page.start, page.end, page.padTo);
  if (rows > 0) parts.push(rows);
  return remainingBudget(metrics, parts);
}

function attachGtc(
  pages: ProductPagePlan[],
  metrics: PaginationMetrics,
) {
  const items = metrics.gtcItemHeights;
  if (items.length === 0) {
    if (pages.length > 0) pages[pages.length - 1].showNotice = true;
    return;
  }

  let index = 0;
  const last = pages[pages.length - 1];

  if (last && last.role === "close") {
    const withNotice = leftoverOnPage(last, metrics, true);
    const allHeight = ceil(metrics.gtcTitle) + sumRange(items, 0, items.length);
    if (allHeight <= withNotice) {
      last.gtcStart = 0;
      last.gtcEnd = items.length;
      last.showGtcHeading = true;
      last.showNotice = true;
      return;
    }

    const withoutNotice =
      leftoverOnPage(last, metrics, false) - ceil(metrics.continuedLabel);
    const count = takeForward(
      items,
      0,
      withoutNotice,
      ceil(metrics.gtcTitle),
      false,
    );
    if (count > 0) {
      last.gtcStart = 0;
      last.gtcEnd = count;
      last.showGtcHeading = true;
      index = count;
    }
  }

  const continueBudget = remainingBudget(metrics, [
    metrics.header,
    metrics.title,
    metrics.footer,
    metrics.continueNote,
    metrics.spacerMin,
  ]);
  const continueBudgetWithNotice = remainingBudget(metrics, [
    metrics.header,
    metrics.title,
    metrics.footer,
    metrics.continueNote,
    metrics.spacerMin,
    metrics.notice,
  ]);

  while (index < items.length) {
    const heading = index === 0 ? ceil(metrics.gtcTitle) : 0;
    const rest = ceil(heading) + sumRange(items, index, items.length);
    if (rest <= continueBudgetWithNotice) {
      pages.push({
        role: "gtc",
        start: 0,
        end: 0,
        gtcStart: index,
        gtcEnd: items.length,
        showGtcHeading: index === 0,
        showNotice: true,
      });
      index = items.length;
      break;
    }

    const take = takeForward(items, index, continueBudget, heading, true);
    pages.push({
      role: "gtc",
      start: 0,
      end: 0,
      gtcStart: index,
      gtcEnd: index + take,
      showGtcHeading: index === 0,
    });
    index += take;
  }

  if (pages.length > 0) pages[pages.length - 1].showNotice = true;
}

export function packProductPages(
  lineCount: number,
  metrics: PaginationMetrics,
): ProductPagePlan[] {
  const heights = metrics.rowHeights.slice(0, lineCount);
  const chrome = tableChrome(metrics);
  const spacer = metrics.spacerMin;
  const gtcMin = gtcMinimum(metrics);

  // A short quotation is one commercial sheet. General terms always
  // follow on their own page.
  const shortBudget = remainingBudget(metrics, [
    metrics.header,
    metrics.title,
    metrics.footer,
    metrics.customerIntro,
    metrics.closing,
    spacer,
  ]);

  const realTable = chrome + sumRange(heights, 0, heights.length);
  const fitsShort =
    heights.length === 0
      ? chrome + metrics.emptyRowHeight <= shortBudget
      : realTable <= shortBudget;

  let pages: ProductPagePlan[];

  if (fitsShort) {
    let padTo = Math.max(heights.length, 1);
    let used = heights.length === 0 ? chrome : realTable;
    const empty = Math.max(1, ceil(metrics.emptyRowHeight));
    while (padTo < MIN_BODY_ROWS && used + empty <= shortBudget) {
      padTo += 1;
      used += empty;
    }
    pages = [{ role: "short", start: 0, end: lineCount, padTo }];
  } else {
    const startBudget = remainingBudget(metrics, [
      metrics.header,
      metrics.title,
      metrics.footer,
      metrics.customerIntro,
      metrics.continuedLabel,
      spacer,
    ]);
    const middleBudget = remainingBudget(metrics, [
      metrics.header,
      metrics.title,
      metrics.footer,
      metrics.continueNote,
      metrics.continuedLabel,
      spacer,
    ]);
    const closeBudget = remainingBudget(metrics, [
      metrics.header,
      metrics.title,
      metrics.footer,
      metrics.continueNote,
      metrics.closing,
      spacer,
      gtcMin,
    ]);

    pages = [];
    let index = 0;

    const startCount = takeForward(heights, index, startBudget, chrome);
    pages.push({ role: "start", start: index, end: index + startCount });
    index += startCount;

    while (index < lineCount) {
      const restTable = chrome + sumRange(heights, index, lineCount);
      if (restTable <= closeBudget) {
        pages.push({ role: "close", start: index, end: lineCount });
        index = lineCount;
        break;
      }

      const middleTake = takeForward(heights, index, middleBudget, chrome);
      pages.push({ role: "middle", start: index, end: index + middleTake });
      index += middleTake;
    }

    if (pages[pages.length - 1]?.role !== "close") {
      pages.push({ role: "close", start: lineCount, end: lineCount });
    }
  }

  attachGtc(pages, metrics);
  return pages;
}
