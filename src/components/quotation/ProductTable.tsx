import type { ComputedLine } from "../../types/quotation";
import { formatINR } from "../../utils/money";

type ProductTableProps = {
  lines: ComputedLine[];
  probeEmpty?: boolean;
};

function cell(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return "";
  return String(value);
}

export function ProductTable({ lines, probeEmpty = false }: ProductTableProps) {
  return (
    <table className="q-table">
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
        {lines.map((line) => (
          <tr key={line.id} data-q-row="item">
            <td className="sr">{line.sr}</td>
            <td className="part">{line.partNumber}</td>
            <td className="desc">{line.description}</td>
            <td>{line.make}</td>
            <td className="center">{line.hsn}</td>
            <td className="center">{cell(line.quantity)}</td>
            <td className="money">{formatINR(line.unitPrice)}</td>
            <td className="center">
              {line.discount === null || line.discount === undefined ? "" : `${line.discount}%`}
            </td>
            <td className="money">{formatINR(line.discountedPrice)}</td>
            <td className="money">{formatINR(line.totalAmount)}</td>
          </tr>
        ))}
        {probeEmpty ? (
          <tr className="q-table__probe" data-q-row="probe">
            <td className="sr">&nbsp;</td>
            <td className="part">&nbsp;</td>
            <td className="desc">&nbsp;</td>
            <td>&nbsp;</td>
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
