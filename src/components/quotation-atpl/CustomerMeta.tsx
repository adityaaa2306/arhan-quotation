import { formatPreparedBy } from "../../data/quotations";
import type { Customer, PreparedBy } from "../../types/quotation";

type Props = {
  customer: Customer;
  quotationNumber: string;
  revision: string;
  date: string;
  reference: string;
  preparedBy: PreparedBy;
};

function formatAtplReference(value: string) {
  const match = value.match(/^(.*?\bdated)\s+(\S[\s\S]*)$/i);
  if (match) return `${match[1]}\n${match[2]}`;
  return value;
}

function Panel({
  title,
  rows,
  tableClassName = "atpl-panel",
}: {
  title: string;
  rows: { label: string; value: string; wrap?: boolean }[];
  tableClassName?: string;
}) {
  return (
    <section className="atpl-block">
      <div className="atpl-label atpl-label--cut">{title}</div>
      <table className={tableClassName}>
        <colgroup>
          <col className="atpl-panel__col-label" />
          <col className="atpl-panel__col-colon" />
          <col />
        </colgroup>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className={row.wrap ? "atpl-panel__wrap" : undefined}>
              <th scope="row">{row.label}</th>
              <td className="atpl-panel__colon">:</td>
              <td className="atpl-panel__value">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function AtplCustomerMeta({
  customer,
  quotationNumber,
  revision,
  date,
  reference,
  preparedBy,
}: Props) {
  return (
    <div className="atpl-meta">
      <Panel
        title="CUSTOMER / BILL TO"
        rows={[
          { label: "Company Name", value: customer.companyName },
          { label: "Address", value: customer.address, wrap: true },
          { label: "Kind Attn.", value: customer.kindAttention },
          { label: "Designation", value: customer.designation },
          { label: "Email ID", value: customer.email },
          { label: "Subject", value: customer.subject },
        ]}
      />
      <Panel
        title="QUOTATION DETAILS"
        tableClassName="atpl-panel atpl-panel--details"
        rows={[
          { label: "Quotation No.", value: quotationNumber },
          { label: "Revision", value: revision },
          { label: "Date", value: date },
          { label: "Reference", value: formatAtplReference(reference), wrap: true },
          { label: "Prepared by", value: formatPreparedBy(preparedBy), wrap: true },
        ]}
      />
    </div>
  );
}
