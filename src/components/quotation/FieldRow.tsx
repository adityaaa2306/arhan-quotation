type FieldRowProps = {
  label: string;
  value?: string;
  tall?: boolean;
};

export function FieldRow({ label, value, tall }: FieldRowProps) {
  return (
    <div className={`q-field${tall ? " q-field--tall" : ""}`}>
      <span className="q-field__label">{label}</span>
      <div className="q-field__value">{value}</div>
    </div>
  );
}
