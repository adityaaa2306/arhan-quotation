import {
  isInclusive,
  JAPAN_BANK_CHARGE,
  JAPAN_BANK_CHARGE_THRESHOLD,
} from "../data/commercialTerms";
import type {
  Annexure,
  ComputedLine,
  QuotationData,
  QuotationItem,
  QuotationTotals,
} from "../types/quotation";

export const MIN_BODY_ROWS = 12;

export function computeLine(item: QuotationItem, sr: number): ComputedLine {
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

export type ComputedAnnexure = Annexure & {
  lines: ComputedLine[];
  subtotal: number;
};

export function computeAnnexures(data: QuotationData): ComputedAnnexure[] {
  return data.annexures.map((annexure) => {
    const lines = annexure.items.map((item, index) => computeLine(item, index + 1));
    const subtotal = lines.reduce((sum, line) => sum + (line.taxableValue ?? 0), 0);
    return { ...annexure, lines, subtotal };
  });
}

export function computeLines(data: QuotationData): ComputedLine[] {
  return data.annexures
    .flatMap((annexure) => annexure.items)
    .map((item, index) => computeLine(item, index + 1));
}

export function quotationHasDiscount(data: QuotationData): boolean {
  return data.annexures.some((annexure) =>
    annexure.items.some((item) => (item.discount ?? 0) > 0),
  );
}

export function hasPricedLines(data: QuotationData): boolean {
  return data.annexures.some((annexure) =>
    annexure.items.some((item) => item.quantity !== null && item.unitPrice !== null),
  );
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

export function quotationGstLabel(data: QuotationData, lines: ComputedLine[]): string {
  const rates = new Set<number>();
  for (const line of lines) {
    if (line.taxableValue === null || line.gst === null) continue;
    rates.add(line.gst);
  }
  const charges = effectiveFreightAmount(data) + effectivePackingAmount(data);
  if (charges !== 0 && data.chargeGstRate !== null) rates.add(data.chargeGstRate);
  if (rates.size === 1) return `GST Amount (${[...rates][0]}%)`;
  return "GST Amount";
}

export function effectiveFreightAmount(data: QuotationData): number {
  if (isInclusive(data.terms.freightInsurance)) return 0;
  return data.freightAmount ?? 0;
}

export function effectivePackingAmount(data: QuotationData): number {
  if (isInclusive(data.terms.packingForwarding)) return 0;
  return data.packingAmount ?? 0;
}

/** ¥10,000 when a Japan order is priced and its goods value is below ¥1,000,000. */
export function japanBankCharge(subTotal: number, hasOrder: boolean): number {
  if (!hasOrder || subTotal >= JAPAN_BANK_CHARGE_THRESHOLD) return 0;
  return JAPAN_BANK_CHARGE;
}

export function computeTotals(
  data: QuotationData,
  options?: { japan?: boolean },
): QuotationTotals {
  const annexures = computeAnnexures(data);
  const subTotal = annexures.reduce((sum, annexure) => sum + annexure.subtotal, 0);
  const componentGst = annexures.reduce(
    (sum, annexure) =>
      sum +
      annexure.lines.reduce((lineSum, line) => {
        if (line.taxableValue === null) return lineSum;
        return lineSum + (line.taxableValue * (line.gst ?? 0)) / 100;
      }, 0),
    0,
  );
  const freightAmount = effectiveFreightAmount(data);
  const packingAmount = effectivePackingAmount(data);
  const chargeGst =
    data.chargeGstRate === null
      ? 0
      : ((freightAmount + packingAmount) * data.chargeGstRate) / 100;
  const gstAmount = componentGst + chargeGst;
  const bankCharges = options?.japan ? japanBankCharge(subTotal, hasPricedLines(data)) : 0;
  const rawGrand = subTotal + freightAmount + packingAmount + gstAmount + bankCharges;
  const grandTotal = Math.round(rawGrand);
  const roundOff = grandTotal - rawGrand;

  return {
    subTotal,
    freightAmount,
    packingAmount,
    gstAmount,
    bankCharges,
    roundOff,
    grandTotal,
  };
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
