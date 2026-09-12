import type { Customer } from "../../types/quotation";
import { PinIcon } from "../quotation/icons";

type CustomerMetaProps = {
  customer: Customer;
};

type CustomerRowProps = {
  label: string;
  value?: string;
  pin?: boolean;
};

function CustomerRow({ label, value, pin = false }: CustomerRowProps) {
  return (
    <tr>
      <th scope="row">{label}</th>
      <td className="qm-customer__colon">:</td>
      <td className="qm-customer__value">
        {pin && value ? <PinIcon className="qm-customer__pin" /> : null}
        {value}
      </td>
    </tr>
  );
}

export function CustomerMeta({ customer }: CustomerMetaProps) {
  return (
    <section className="qm-meta">
      <table className="qm-customer">
        <colgroup>
          <col className="qm-customer__col-label" />
          <col className="qm-customer__col-colon" />
          <col className="qm-customer__col-value" />
        </colgroup>
        <thead>
          <tr>
            <th className="qm-customer__head" colSpan={3} scope="colgroup">
              <span className="qm-tab">CUSTOMER / BILL TO</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <CustomerRow label="Company Name" value={customer.companyName} />
          <CustomerRow label="Address" value={customer.address} pin />
          <CustomerRow label="Kind Attn." value={customer.kindAttention} />
          <CustomerRow label="Designation" value={customer.designation} />
          <CustomerRow label="Email ID" value={customer.email} />
          <CustomerRow label="Subject" value={customer.subject} />
        </tbody>
      </table>
    </section>
  );
}
