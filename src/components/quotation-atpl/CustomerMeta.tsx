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
    prepared?: { name: string; email: string };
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
            <tr
              key={row.label}
              className={
                row.prepared
                  ? "atpl-panel__prepared"
                  : row.wrap
                    ? "atpl-panel__wrap"
                    : undefined
              }
            >
              <th scope="row">
                {row.prepared ? (
                  <div className="atpl-prepared">
                    <div className="atpl-prepared__label">{row.label}</div>
                    <div className="atpl-prepared__sign" aria-hidden="true" />
                  </div>
                ) : (
                  row.label
                )}
              </th>
              <td className="atpl-panel__colon">:</td>
              <td className="atpl-panel__value">
                {row.prepared ? (
                  <div className="atpl-prepared__who">
                    <div>{row.prepared.name || "\u00a0"}</div>
                    <div>{row.prepared.email}</div>
                  </div>
                ) : (
                  row.value
                )}
              </td>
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
        fillRest
        rows={[
          { label: "Quotation No.", value: quotationNumber },
          { label: "Revision", value: revision },
          { label: "Date", value: date },
          { label: "Reference", value: reference, wrap: true },
          {
            label: "Prepared by",
            value: "",
            prepared: {
              name: preparedBy.name.trim(),
              email: preparedBy.email.trim(),
            },
          },
        ]}
      />
    </div>
  );
}
