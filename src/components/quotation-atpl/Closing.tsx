import type { QuotationData } from "../../types/quotation";

type Props = {
  data: QuotationData;
};

function Kv({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="atpl-kv">
      <span className="atpl-kv__label">{label}</span>
      <span>:</span>
      <span className="atpl-kv__value">{value}</span>
    </div>
  );
}

function atplRemarks(value: string) {
  return value
    .replace(/Installation and commissioning are not in our scope\.?/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\.\s*\./g, ".")
    .trim();
}

export function AtplClosing({ data }: Props) {
  return (
    <div className="atpl-end">
      <div className="atpl-end__fields">
        <Kv label="Remarks" value={atplRemarks(data.remarks)} />
      </div>
    </div>
  );
}
