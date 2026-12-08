import type { CommercialTerms, QuotationData } from "../types/quotation";

export const QUOTATION_VALIDITY = "30 days from quotation date";

export const INDIA_PRICE_OPTIONS = ["Ex-Works Pune", "Ex-Works FOR Pune"] as const;
export const JAPAN_PRICE_OPTIONS = ["Ex Works Japan", "FOB Japan"] as const;

export const INDIA_PAYMENT_OPTIONS = [
  "100% advance against Proforma Invoice (PI) before dispatch.",
  "30% advance with Purchase Order (PO) and balance 70% against Proforma Invoice (PI) before dispatch.",
  "30 days after delivery.",
  "Custom / Manual",
] as const;

export const JAPAN_PAYMENT_OPTIONS = [
  "100% against Proforma Invoice (PI) before shipment.",
  "30% advance with Purchase Order (PO) and balance 70% against Proforma Invoice (PI) before shipment.",
  "30 days after shipment date.",
] as const;

export const CHARGE_OPTIONS = ["Inclusive", "Extra"] as const;

export const CUSTOM_PAYMENT = "Custom / Manual";

export const JAPAN_BANK_CHARGE_THRESHOLD = 1_000_000;
export const JAPAN_BANK_CHARGE = 10_000;

function listed(options: readonly string[], value: string) {
  return options.includes(value);
}

function regionalValue(current: string, options: readonly string[], fallback: string) {
  if (listed(options, current) || current.trim() === "") return current;
  return fallback;
}

export function isInclusive(value: string) {
  return value.trim().toLowerCase() === "inclusive";
}

export function paymentTermsText(terms: CommercialTerms) {
  if (terms.paymentTerms === CUSTOM_PAYMENT) return terms.paymentTermsCustom.trim();
  return terms.paymentTerms;
}

export function freightSummaryLabel(priceBasis: string, japan: boolean) {
  if (japan) return priceBasis === "FOB Japan" ? "Domestic Freight" : "Freight & Insurance";
  return priceBasis === "Ex-Works FOR Pune" ? "Freight" : "Freight & Insurance";
}

export function freightAmountLabel(priceBasis: string, japan: boolean) {
  return `${freightSummaryLabel(priceBasis, japan)} amount`;
}

/** Keeps delivery text and amounts, and maps prices, payment, packing, and freight onto the active template. */
export function withRegionTerms(data: QuotationData, japan: boolean): QuotationData {
  const prices = japan ? JAPAN_PRICE_OPTIONS : INDIA_PRICE_OPTIONS;
  const payments = japan ? JAPAN_PAYMENT_OPTIONS : INDIA_PAYMENT_OPTIONS;
  return {
    ...data,
    terms: {
      ...data.terms,
      priceBasis: regionalValue(data.terms.priceBasis, prices, prices[0]),
      paymentTerms: regionalValue(data.terms.paymentTerms, payments, payments[0]),
      packingForwarding: regionalValue(data.terms.packingForwarding, CHARGE_OPTIONS, "Extra"),
      freightInsurance: regionalValue(data.terms.freightInsurance, CHARGE_OPTIONS, "Extra"),
    },
  };
}
