import { formatPreparedBy } from "../../data/quotations";
import type { Customer, PreparedBy } from "../../types/quotation";
import { FieldRow } from "./FieldRow";

type CustomerDetailsProps = {
  customer: Customer;
  quotationNumber: string;
  revision: string;
  date: string;
  reference: string;
  preparedBy: PreparedBy;
};

export function CustomerDetails({
  customer,
  quotationNumber,
  revision,
  date,
  reference,
  preparedBy,
}: CustomerDetailsProps) {
  return (
    <section className="q-meta">
      <article className="q-box">
        <header className="q-box__head">CUSTOMER / BILL TO</header>
        <div className="q-box__body">
          <FieldRow label="Company Name" value={customer.companyName} />
          <FieldRow label="Address" value={customer.address} tall />
          <FieldRow label="Kind Attn." value={customer.kindAttention} />
          <FieldRow label="Designation" value={customer.designation} />
          <FieldRow label="Email ID" value={customer.email} />
          <FieldRow label="Subject" value={customer.subject} />
        </div>
      </article>

      <article className="q-box">
        <header className="q-box__head">QUOTATION DETAILS</header>
        <div className="q-box__body q-box__body--spaced">
          <FieldRow label="Quotation No." value={quotationNumber} />
          <FieldRow label="Revision" value={revision} />
          <FieldRow label="Date" value={date} />
          <FieldRow label="Reference" value={reference} />
          <FieldRow label="Prepared by" value={formatPreparedBy(preparedBy)} tall />
        </div>
      </article>
    </section>
  );
}
