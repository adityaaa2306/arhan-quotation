import type { CommercialTerms } from "../../types/quotation";

const TERM_ROWS: { key: keyof CommercialTerms; label: string }[] = [
  { key: "deliverySchedule", label: "Delivery Schedule" },
  { key: "freightInsurance", label: "Freight & Insurance" },
  { key: "paymentTerms", label: "Payment Terms" },
  { key: "packingForwarding", label: "Packing & Forwarding" },
  { key: "validity", label: "Validity" },
];

type CommercialTermsProps = {
  terms: CommercialTerms;
};

export function CommercialTermsBlock({ terms }: CommercialTermsProps) {
  return (
    <section className="q-terms">
      <h3 className="q-terms__title">COMMERCIAL TERMS &amp; CONDITIONS</h3>
      <ol className="q-terms__list">
        {TERM_ROWS.map((row, index) => (
          <li key={row.key} className="q-terms__row">
            <span className="q-terms__label">
              {index + 1}. {row.label}
            </span>
            <div className="q-terms__box">
              <span className="q-terms__value">{terms[row.key]}</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
