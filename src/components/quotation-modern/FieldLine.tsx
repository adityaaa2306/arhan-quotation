import { PinIcon } from "../quotation/icons";

type FieldLineProps = {
  label: string;
  value?: string;
  pin?: boolean;
};

export function FieldLine({ label, value, pin = false }: FieldLineProps) {
  return (
    <div className="qm-line">
      <span className="qm-line__label">{label}</span>
      <span className="qm-line__colon">:</span>
      <span className="qm-line__value">
        {pin && value ? <PinIcon className="qm-line__pin" /> : null}
        {value}
      </span>
    </div>
  );
}
