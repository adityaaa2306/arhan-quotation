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
  const remarks = atplRemarks(data.remarks);
  if (!remarks) return null;
  return (
    <div className="atpl-end">
      <div className="atpl-end__fields">
        <Kv label="Remarks" value={remarks} />
      </div>
    </div>
  );
}

function SignField({
  label,
  value,
  line = false,
}: {
  label: string;
  value?: string;
  line?: boolean;
}) {
  return (
    <div className={`atpl-signoff__item${line ? " atpl-signoff__item--line" : ""}`}>
      <span className="atpl-signoff__label">{label}</span>
      <span className="atpl-signoff__colon">:</span>
      {line ? <span className="atpl-signoff__line" /> : <span className="atpl-signoff__value">{value}</span>}
    </div>
  );
}

export function AtplSignOff({ remarks = "" }: { remarks?: string }) {
  const note = atplRemarks(remarks);
  if (!note) return null;
  return (
    <div className="atpl-signoff">
      <div className="atpl-signoff__remarks">
        <SignField label="Remarks" value={note} />
      </div>
    </div>
  );
}
