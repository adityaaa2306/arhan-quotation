export type SummaryPagePlan = {
  kind: "summary";
  rowStart: number;
  rowEnd: number;
  showIntro: boolean;
  showTotals: boolean;
};

export type AnnexureBlockPlan = {
  annexureIndex: number;
  lineStart: number;
  lineEnd: number;
  showHeading: boolean;
  showSubtotal: boolean;
  continued: boolean;
};

export type DetailPagePlan = {
  kind: "detail";
  blocks: AnnexureBlockPlan[];
  gtcStart: number;
  gtcEnd: number;
  showGtcHeading: boolean;
};

export type GtcPagePlan = {
  kind: "gtc";
  gtcStart: number;
  gtcEnd: number;
  showHeading: boolean;
};

export type QuotePagePlan = SummaryPagePlan | DetailPagePlan | GtcPagePlan;

export type AnnexurePageMetrics = {
  innerHeight: number;
  header: number;
  title: number;
  footer: number;
  spacerMin: number;
  continuedLabel: number;
  continueNote: number;
  customerIntro: number;
  terms: number;
  summaryHead: number;
  summaryRowHeights: number[];
  totals: number;
  remarks: number;
  thead: number;
  tableMargin: number;
  headingHeights: number[];
  continueHeights: number[];
  subtotalHeights: number[];
  rowHeights: number[][];
  gtcTitle: number;
  gtcContinueTitle: number;
  gtcItemHeights: number[];
  gtcGap: number;
};

function ceil(n: number) {
  return Math.max(0, Math.ceil(n));
}

function sum(values: number[], start = 0, end = values.length) {
  let total = 0;
  for (let i = start; i < end; i += 1) total += ceil(values[i] ?? 0);
  return total;
}

function bodyBudget(metrics: AnnexurePageMetrics, laterPage: boolean) {
  return Math.floor(
    metrics.innerHeight -
      ceil(metrics.header) -
      ceil(metrics.title) -
      ceil(metrics.footer) -
      ceil(metrics.spacerMin) -
      ceil(metrics.continuedLabel) -
      (laterPage ? ceil(metrics.continueNote) : 0),
  );
}

function plansEqual(a: QuotePagePlan[], b: QuotePagePlan[]) {
  return JSON.stringify(a) === JSON.stringify(b);
}

export { plansEqual as quotePlansEqual };

function takeRows(
  heights: number[],
  start: number,
  space: number,
  subtotal: number,
) {
  let take = 0;
  let used = 0;
  while (start + take < heights.length) {
    const next = ceil(heights[start + take] ?? 0);
    const last = start + take + 1 === heights.length;
    const withSub = last ? subtotal : 0;
    if (take === 0 && next > space) return { take: 1, used: next, subtotalFits: false };
    if (last && used + next <= space && used + next + withSub > space) {
      return { take: take + 1, used: used + next, subtotalFits: false };
    }
    if (used + next + withSub > space) break;
    used += next;
    take += 1;
    if (last) return { take, used, subtotalFits: true };
  }
  return { take, used, subtotalFits: false };
}

export function packQuotePages(metrics: AnnexurePageMetrics): QuotePagePlan[] {
  const pages: QuotePagePlan[] = [];
  const firstBudget = Math.max(1, bodyBudget(metrics, false));
  const nextBudget = Math.max(1, bodyBudget(metrics, true));
  const rows = metrics.summaryRowHeights;
  const summaryChrome = ceil(metrics.summaryHead);
  const tail = ceil(metrics.totals) + ceil(metrics.remarks);
  const intro = ceil(metrics.customerIntro) + ceil(metrics.terms);

  const everything = intro + summaryChrome + sum(rows) + tail;
  if (everything <= firstBudget) {
    pages.push({
      kind: "summary",
      rowStart: 0,
      rowEnd: rows.length,
      showIntro: true,
      showTotals: true,
    });
  } else {
    let index = 0;
    let first = true;
    let guard = 0;
    while (guard < rows.length + 4) {
      guard += 1;
      const budget = first ? firstBudget : nextBudget;
      const fixed = (first ? intro : 0) + summaryChrome;
      const space = Math.max(0, budget - fixed);
      const rest = sum(rows, index) + tail;
      if (rest <= space || index >= rows.length) {
        pages.push({
          kind: "summary",
          rowStart: index,
          rowEnd: rows.length,
          showIntro: first,
          showTotals: true,
        });
        break;
      }
      const taken = takeRows(rows, index, space, Number.POSITIVE_INFINITY);
      const count = Math.max(1, taken.take);
      pages.push({
        kind: "summary",
        rowStart: index,
        rowEnd: Math.min(rows.length, index + count),
        showIntro: first,
        showTotals: false,
      });
      index += count;
      first = false;
      if (index >= rows.length) {
        pages.push({
          kind: "summary",
          rowStart: index,
          rowEnd: index,
          showIntro: false,
          showTotals: true,
        });
        break;
      }
    }
  }

  type OpenDetail = {
    blocks: AnnexureBlockPlan[];
    used: number;
    budget: number;
  };
  const details: OpenDetail[] = [];
  let open: OpenDetail | null = null;
  const current = (): OpenDetail | null => open;

  const fresh = (): OpenDetail => {
    const page: OpenDetail = { blocks: [], used: 0, budget: nextBudget };
    details.push(page);
    open = page;
    return page;
  };

  for (let annexureIndex = 0; annexureIndex < metrics.rowHeights.length; annexureIndex += 1) {
    if (annexureIndex > 0) fresh();
    const lineHeights = metrics.rowHeights[annexureIndex] ?? [];
    const heading = ceil(metrics.headingHeights[annexureIndex] ?? 0);
    const subtotal = ceil(metrics.subtotalHeights[annexureIndex] ?? 0);
    const continued = ceil(metrics.continueHeights[annexureIndex] ?? 0);
    const table = ceil(metrics.tableMargin) + ceil(metrics.thead);
    let line = 0;
    let started = false;

    const place = (block: AnnexureBlockPlan, height: number) => {
      let page: OpenDetail | null = current();
      if (!page || (page.used > 0 && page.used + height > page.budget)) page = fresh();
      page.blocks.push(block);
      page.used += height;
    };

    if (lineHeights.length === 0) {
      place(
        {
          annexureIndex,
          lineStart: 0,
          lineEnd: 0,
          showHeading: true,
          showSubtotal: true,
          continued: false,
        },
        table + heading + subtotal,
      );
      continue;
    }

    let guard = 0;
    while (line < lineHeights.length && guard < lineHeights.length + 3) {
      guard += 1;
      const isContinued = started;
      const head = isContinued ? continued : heading;
      const chrome = table + head;
      let page: OpenDetail | null = current();
      if (
        !page ||
        (page.used > 0 &&
          page.used + chrome + ceil(lineHeights[line] ?? 0) > page.budget)
      ) {
        page = fresh();
      }
      const space = Math.max(0, page.budget - page.used - chrome);
      const taken = takeRows(lineHeights, line, space, subtotal);
      const count = Math.max(1, taken.take);
      const end = Math.min(lineHeights.length, line + count);
      const finished = end >= lineHeights.length;
      const showSubtotal = finished && taken.subtotalFits;
      page.blocks.push({
        annexureIndex,
        lineStart: line,
        lineEnd: end,
        showHeading: !isContinued,
        showSubtotal,
        continued: isContinued,
      });
      page.used += chrome + sum(lineHeights, line, end) + (showSubtotal ? subtotal : 0);
      line = end;
      started = true;
      if (finished && !showSubtotal) {
        const height = table + continued + subtotal;
        place(
          {
            annexureIndex,
            lineStart: end,
            lineEnd: end,
            showHeading: false,
            showSubtotal: true,
            continued: true,
          },
          height,
        );
      }
    }
  }

  for (const page of details) {
    pages.push({
      kind: "detail",
      blocks: page.blocks,
      gtcStart: 0,
      gtcEnd: 0,
      showGtcHeading: false,
    });
  }

  attachGtc(pages, metrics, nextBudget);
  return pages.length > 0
    ? pages
    : [{ kind: "summary", rowStart: 0, rowEnd: 0, showIntro: true, showTotals: true }];
}

function attachGtc(pages: QuotePagePlan[], metrics: AnnexurePageMetrics, nextBudget: number) {
  const items = metrics.gtcItemHeights;
  if (items.length === 0) return;
  let index = 0;
  const gtcBudget = nextBudget;
  while (index < items.length) {
    const heading = index === 0 ? ceil(metrics.gtcTitle) : ceil(metrics.gtcContinueTitle);
    let take = 0;
    let used = heading;
    while (index + take < items.length) {
      const next = ceil(items[index + take] ?? 0) + (index + take < items.length - 1 ? ceil(metrics.gtcGap) : 0);
      if (take > 0 && used + next > gtcBudget) break;
      used += next;
      take += 1;
      if (take === 1 && used > gtcBudget) break;
    }
    take = Math.max(1, take);
    pages.push({
      kind: "gtc",
      gtcStart: index,
      gtcEnd: Math.min(items.length, index + take),
      showHeading: index === 0,
    });
    index += take;
  }
}
