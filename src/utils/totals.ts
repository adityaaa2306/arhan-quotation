import type { ComputedLine, QuotationData, QuotationTotals } from "../types/quotation";

export const MIN_BODY_ROWS = 12;

export function computeLine(
  item: QuotationData["items"][number],
  sr: number,
): ComputedLine {
  const hasQty = item.quantity !== null && item.quantity !== undefined;
  const hasPrice = item.unitPrice !== null && item.unitPrice !== undefined;
  const listPrice = hasPrice ? Number(item.unitPrice) : null;
  const discount = item.discount ?? 0;
  const discountedPrice =
    listPrice === null ? null : listPrice * (1 - Number(discount) / 100);
  const taxableValue =
    hasQty && discountedPrice !== null
      ? Number(item.quantity) * discountedPrice
      : null;
  const gst = item.gst ?? 0;
  const totalAmount =
    taxableValue === null ? null : taxableValue + (taxableValue * gst) / 100;

  return {
    ...item,
    sr,
    discountedPrice,
    taxableValue,
    totalAmount,
  };
}

export function computeLines(data: QuotationData): ComputedLine[] {
  return data.items.map((item, index) => computeLine(item, index + 1));
}

export function gstRateLabel(lines: { gst: number | null }[]): string {
  const rates = [
    ...new Set(
      lines
        .map((line) => line.gst)
        .filter((rate): rate is number => rate !== null && rate !== undefined),
    ),
  ];
  if (rates.length === 1) return `GST Amount (${rates[0]}%)`;
  return "GST Amount";
}

export function computeTotals(lines: ComputedLine[]): QuotationTotals {
  const subTotal = lines.reduce((sum, line) => sum + (line.taxableValue ?? 0), 0);
  const gstAmount = lines.reduce((sum, line) => {
    if (line.taxableValue === null) return sum;
    return sum + (line.taxableValue * (line.gst ?? 0)) / 100;
  }, 0);
  const rawGrand = subTotal + gstAmount;
  const grandTotal = Math.round(rawGrand);
  const roundOff = grandTotal - rawGrand;

  return { subTotal, gstAmount, roundOff, grandTotal };
}

export function paddedLines(lines: ComputedLine[], minRows = MIN_BODY_ROWS): ComputedLine[] {
  if (lines.length >= minRows) return lines;
  const padCount = minRows - lines.length;
  const blanks: ComputedLine[] = Array.from({ length: padCount }, (_, i) => ({
    id: `blank-${i}`,
    partNumber: "",
    description: "",
    make: "",
    hsn: "",
    gst: null,
    quantity: null,
    unitPrice: null,
    discount: null,
    sr: lines.length + i + 1,
    discountedPrice: null,
    taxableValue: null,
    totalAmount: null,
  }));
  return [...lines, ...blanks];
}
