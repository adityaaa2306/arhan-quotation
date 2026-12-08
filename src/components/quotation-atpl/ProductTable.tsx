import type { ComputedLine } from "../../types/quotation";
import { formatMoney, type QuotationCurrency } from "../../utils/money";

type Props = {
  lines: ComputedLine[];
  probeEmpty?: boolean;
  currency?: QuotationCurrency;
  heading?: { code: string; description: string } | null;
  subtotal?: { code: string; text: string } | null;
  measureIndex?: number;
  amount?: "taxable" | "gross";
  /** Shown for every row only when the quotation has at least one discount. */
  showDiscount?: boolean;
  measure?: boolean;
};

function cell(value: string | number | null | undefined, fallback = "") {
  if (value === null || value === undefined || value === "") return fallback;
  return String(value);
}

function discountLabel(discount: number | null | undefined, blank: boolean) {
  if (blank) return "";
  if (discount === null || discount === undefined) return "—";
  return `${discount}%`;
}

export function AtplProductTable({
  lines,
  probeEmpty = false,
  currency = "INR",
  heading = null,
  subtotal = null,
  measureIndex,
  amount = "taxable",
  showDiscount = false,
  measure = false,
}: Props) {
  const trail = showDiscount ? 9 : 8;
  return (
    <table
      className={`atpl-table${showDiscount ? "" : " atpl-table--no-discount"}`}
      data-measure={measure ? "parts-table" : undefined}
    >
      <colgroup>
        <col className="col-sr" />
        <col className="col-part" />
        <col className="col-desc" />
        <col className="col-make" />
        <col className="col-hsn" />
        <col className="col-qty" />
        <col className="col-price" />
        {showDiscount ? <col className="col-discount" /> : null}
        <col className="col-discounted" />
        <col className="col-total" />
      </colgroup>
      <thead>
        <tr>
          <th className="atpl-th-fit">Sr.</th>
          <th className="atpl-th-fit">Part No.</th>
          <th className="desc atpl-th-fit">Model / Description</th>
          <th className="atpl-th-fit">Make</th>
          <th className="atpl-th-fit">HSN / SAC</th>
          <th className="atpl-th-fit">Qty</th>
          <th className="atpl-th-fit">List Price</th>
          {showDiscount ? <th className="atpl-th-fit">Disc.</th> : null}
          <th className="atpl-th-fit">Disc. Price ({currency})</th>
          <th className="atpl-th-fit">Total Amount</th>
        </tr>
      </thead>
      <tbody>
        {heading ? (
          <tr
            className="atpl-annex-head"
            data-annex-head={measureIndex}
          >
            <td className="atpl-annex-code">{heading.code}</td>
            <td className="atpl-annex-desc" colSpan={trail}>
              {heading.description}
            </td>
          </tr>
        ) : null}
        {lines.map((line) => {
          const blank = !line.partNumber && !line.description && !line.make;
          const dash = blank ? "" : "—";
          return (
            <tr key={line.id} data-q-row="item" data-annex-line={measureIndex}>
              <td className="center">{line.sr}</td>
              <td className="center part">{line.partNumber || dash}</td>
              <td className="desc">{line.description}</td>
              <td className="center atpl-td-fit">{cell(line.make, dash)}</td>
              <td className="center atpl-td-fit">{cell(line.hsn, dash)}</td>
              <td className="center atpl-td-fit">{cell(line.quantity, dash)}</td>
              <td className="money atpl-td-fit">{formatMoney(line.unitPrice, currency)}</td>
              {showDiscount ? (
                <td className="center atpl-td-fit">{discountLabel(line.discount, blank)}</td>
              ) : null}
              <td className="money atpl-td-fit">{formatMoney(line.discountedPrice, currency)}</td>
              <td className="money atpl-td-fit">
                {formatMoney(amount === "gross" ? line.totalAmount : line.taxableValue, currency)}
              </td>
            </tr>
          );
        })}
        {subtotal ? (
          <tr className="atpl-annex-sub" data-annex-sub={measureIndex}>
            <td colSpan={trail}>ANNEXURE {subtotal.code} SUBTOTAL</td>
            <td className="money">{subtotal.text}</td>
          </tr>
        ) : null}
        {probeEmpty ? (
          <tr className="q-table__probe" data-q-row="probe">
            <td className="center">&nbsp;</td>
            <td className="center part">&nbsp;</td>
            <td className="desc">&nbsp;</td>
            <td className="center atpl-td-fit">&nbsp;</td>
            <td className="center atpl-td-fit">&nbsp;</td>
            <td className="center atpl-td-fit">&nbsp;</td>
            <td className="money atpl-td-fit">&nbsp;</td>
            {showDiscount ? <td className="center atpl-td-fit">&nbsp;</td> : null}
            <td className="money atpl-td-fit">&nbsp;</td>
            <td className="money atpl-td-fit">&nbsp;</td>
          </tr>
        ) : null}
      </tbody>
    </table>
  );
}
