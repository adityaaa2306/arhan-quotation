const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];

const TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

function twoDigits(n: number): string {
  if (n === 0) return "";
  if (n < 20) return ONES[n];
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return `${TENS[ten]}${one ? ` ${ONES[one]}` : ""}`.trim();
}

function threeDigits(n: number): string {
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = [];
  if (hundred) parts.push(`${ONES[hundred]} Hundred`);
  if (rest) parts.push(twoDigits(rest));
  return parts.join(" ");
}

function isFiniteNumber(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function integerToIndianWords(value: number): string {
  if (value <= 0) return "";

  const parts: string[] = [];
  let remaining = value;

  const crore = Math.floor(remaining / 1_00_00_000);
  remaining %= 1_00_00_000;
  if (crore) {
    const croreWords =
      crore < 1000 ? threeDigits(crore) : integerToIndianWords(crore);
    parts.push(`${croreWords} Crore`);
  }

  const lakh = Math.floor(remaining / 1_00_000);
  remaining %= 1_00_000;
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);

  const thousand = Math.floor(remaining / 1000);
  remaining %= 1000;
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);

  if (remaining) parts.push(threeDigits(remaining));

  return parts.join(" ");
}

export function formatINR(value: number | null | undefined): string {
  if (!isFiniteNumber(value)) return "";
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatINRCurrency(
  value: number | null | undefined,
): string {
  if (!isFiniteNumber(value)) return "";
  const absolute = formatINR(Math.abs(value));
  return value < 0 ? `- ₹ ${absolute}` : `₹ ${absolute}`;
}

export type QuotationCurrency = "INR" | "JPY";

export function formatMoney(
  value: number | null | undefined,
  currency: QuotationCurrency = "INR",
): string {
  if (!isFiniteNumber(value)) return "";
  if (currency === "INR") return formatINRCurrency(value);
  const absolute = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(value));
  return value < 0 ? `- ¥ ${absolute}` : `¥ ${absolute}`;
}

export function amountInIndianWords(
  amount: number,
  options?: { rupeesPosition?: "before" | "after" },
): string {
  if (!isFiniteNumber(amount) || amount < 0) return "";

  const rounded = Math.round(amount * 100) / 100;
  const rupees = Math.floor(rounded);
  const paise = Math.round((rounded - rupees) * 100);

  const rupeeWords = integerToIndianWords(rupees) || "Zero";
  const paiseWords = paise ? ` and ${twoDigits(paise)} Paise` : "";

  if (options?.rupeesPosition === "after") {
    return `${rupeeWords} Rupees${paiseWords} Only`;
  }

  return `Rupees ${rupeeWords}${paiseWords} Only`;
}

function integerToInternationalWords(value: number): string {
  if (value <= 0) return "";

  const parts: string[] = [];
  let remaining = value;

  const billion = Math.floor(remaining / 1_000_000_000);
  remaining %= 1_000_000_000;
  if (billion) parts.push(`${threeDigits(billion)} Billion`);

  const million = Math.floor(remaining / 1_000_000);
  remaining %= 1_000_000;
  if (million) parts.push(`${threeDigits(million)} Million`);

  const thousand = Math.floor(remaining / 1000);
  remaining %= 1000;
  if (thousand) parts.push(`${threeDigits(thousand)} Thousand`);

  if (remaining) parts.push(threeDigits(remaining));

  return parts.join(" ");
}

export function amountInWords(
  amount: number,
  currency: QuotationCurrency = "INR",
): string {
  if (currency === "INR") {
    return amountInIndianWords(amount, { rupeesPosition: "after" });
  }
  if (!isFiniteNumber(amount) || amount < 0) return "";

  const rounded = Math.round(amount * 100) / 100;
  const yen = Math.floor(rounded);
  const sen = Math.round((rounded - yen) * 100);
  const yenWords = integerToInternationalWords(yen) || "Zero";
  const senWords = sen ? ` and ${twoDigits(sen)} Sen` : "";
  return `${yenWords} Yen${senWords} Only`;
}
