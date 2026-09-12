import { InfoIcon } from "./icons";

export function SystemNotice() {
  return (
    <aside className="q-notice">
      <InfoIcon className="q-notice__icon" />
      <p>
        This quotation is system-generated and is valid without a manual
        signature or company stamp. Kindly acknowledge receipt of this
        quotation as per records.
      </p>
    </aside>
  );
}
