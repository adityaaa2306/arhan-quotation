import type { ComputedLine } from "../../types/quotation";
import { formatINRCurrency } from "../../utils/money";

type ProductTableProps = {
  lines: ComputedLine[];
  probeEmpty?: boolean;
};

function cell(value: string | number | null | undefined, fallback = "") {
  if (value === null || value === undefined || value === "") return fallback;
  return String(value);
}

function Description({ text }: { text: string }) {
  if (!text) return null;
  const [title, ...rest] = text.split("\n");
  const sub = rest.join("\n").trim();
  return (
    <>
      <span className="desc-title">{title}</span>
      {sub ? <span className="desc-sub">{sub}</span> : null}
    </>
  );
}

export function ModernProductTable({ lines, probeEmpty = false }: ProductTableProps) {
  return (
    <table className="qm-table">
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
          <th>Discounted Price (INR)</th>
          <th>Total Amount</th>
        </tr>
      </thead>
      <tbody>
        {lines.map((line) => {
          const blank = !line.partNumber && !line.description && !line.make;
          const dash = blank ? "" : "—";
          return (
            <tr key={line.id} data-q-row="item">
              <td className="center">{line.sr}</td>
              <td className="center part">{cell(line.partNumber, dash)}</td>
              <td className="desc">
                <Description text={line.description} />
              </td>
              <td className="center">{cell(line.make, dash)}</td>
              <td className="center">{cell(line.hsn, dash)}</td>
              <td className="center">{cell(line.quantity, dash)}</td>
              <td className="money">{formatINRCurrency(line.unitPrice)}</td>
              <td className="center">
                {line.discount === null || line.discount === undefined ? dash : `${line.discount}%`}
              </td>
              <td className="money">{formatINRCurrency(line.discountedPrice)}</td>
              <td className="money">{formatINRCurrency(line.totalAmount)}</td>
            </tr>
          );
        })}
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
