import type { ComputedLine } from "../../types/quotation";
import { formatMoney, type QuotationCurrency } from "../../utils/money";
import { FitAmount } from "./FitAmount";

type Props = {
  lines: ComputedLine[];
  probeEmpty?: boolean;
  currency?: QuotationCurrency;
  heading?: { code: string; description: string } | null;
  subtotal?: { code: string; text: string } | null;
  measureIndex?: number;
  amount?: "taxable" | "gross";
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
  measure = false,
}: Props) {
  const trail = 9;
  return (
    <table
      className="atpl-table"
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
        <col className="col-discount" />
        <col className="col-discounted" />
        <col className="col-total" />
      </colgroup>
      <thead>
        <tr>
          <th>Sr.</th>
          <th>Part No.</th>
          <th>Model / Description</th>
          <th>Make</th>
          <th>HSN / SAC</th>
          <th>Qty</th>
          <th>List Price</th>
          <th>Discount</th>
          <th>Discounted<br />Price ({currency})</th>
          <th>Total Amount</th>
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
              <td className="center part">
                {line.partNumber ? (
                  <FitAmount
                    className="atpl-table__part"
                    text={line.partNumber}
                    preferredPt={8}
                    minPt={5.5}
                  />
                ) : (
                  dash
                )}
              </td>
              <td className="desc">{line.description}</td>
              <td className="center">{cell(line.make, dash)}</td>
              <td className="center">{cell(line.hsn, dash)}</td>
              <td className="center">{cell(line.quantity, dash)}</td>
              <td className="money">
                <FitAmount
                  className="atpl-table__amount"
                  text={formatMoney(line.unitPrice, currency)}
                  preferredPt={8.4}
                  minPt={6}
                />
              </td>
              <td className="center">{discountLabel(line.discount, blank)}</td>
              <td className="money">
                <FitAmount
                  className="atpl-table__amount"
                  text={formatMoney(line.discountedPrice, currency)}
                  preferredPt={8.4}
                  minPt={6}
                />
              </td>
              <td className="money">
                <FitAmount
                  className="atpl-table__amount"
                  text={formatMoney(amount === "gross" ? line.totalAmount : line.taxableValue, currency)}
                  preferredPt={8.4}
                  minPt={6}
                />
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
            <td className="center">&nbsp;</td>
            <td className="center">&nbsp;</td>
            <td className="center">&nbsp;</td>
            <td className="money">&nbsp;</td>
            <td className="center">&nbsp;</td>
            <td className="money">&nbsp;</td>
            <td className="money">&nbsp;</td>
          </tr>
        ) : null}
      </tbody>
    </table>
  );
}
