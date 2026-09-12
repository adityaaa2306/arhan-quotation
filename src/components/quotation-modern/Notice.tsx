import { InfoIcon } from "../quotation/icons";

export function ModernNotice() {
  return (
    <aside className="qm-notice">
      <InfoIcon className="qm-notice__icon" />
      <p>
        This quotation is system-generated and is valid without a manual
        signature or company stamp. Kindly acknowledge receipt of this
        quotation as per records.
      </p>
    </aside>
  );
}
