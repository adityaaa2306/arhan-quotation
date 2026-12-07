import type { Customer, PreparedBy } from "../../types/quotation";

type Props = {
  customer: Customer;
  quotationNumber: string;
  revision: string;
  date: string;
  reference: string;
  preparedBy: PreparedBy;
};

function Panel({
  title,
  rows,
  tableClassName = "atpl-panel",
  fillRest = false,
}: {
  title: string;
  rows: {
    label: string;
    value: string;
    wrap?: boolean;
  }[];
  tableClassName?: string;
  fillRest?: boolean;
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
          {fillRest ? (
            <tr className="atpl-panel__filler" aria-hidden="true">
              <th />
              <td className="atpl-panel__colon" />
              <td />
            </tr>
          ) : null}
        </tbody>
      </table>
    </section>
  );
}

function preparedByValue(preparedBy: PreparedBy) {
  return [preparedBy.name.trim(), preparedBy.phone.trim()].filter(Boolean).join("\n");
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
        ]}
      />
      <Panel
        title="QUOTATION DETAILS"
        tableClassName="atpl-panel atpl-panel--details"
        fillRest
        rows={[
          { label: "Quotation No.", value: quotationNumber },
          { label: "Revision", value: revision },
          { label: "Date", value: date },
          { label: "Reference", value: reference, wrap: true },
          {
            label: "Prepared by",
            value: preparedByValue(preparedBy),
            wrap: true,
          },
        ]}
      />
      <table className="atpl-panel atpl-subject">
        <colgroup>
          <col className="atpl-panel__col-label" />
          <col className="atpl-panel__col-colon" />
          <col />
        </colgroup>
        <tbody>
          <tr className="atpl-panel__wrap">
            <th scope="row">Subject</th>
            <td className="atpl-panel__colon">:</td>
            <td className="atpl-panel__value">{customer.subject}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
