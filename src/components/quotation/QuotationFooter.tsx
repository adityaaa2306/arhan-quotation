import { COMPANY } from "../../data/company";

export function QuotationFooter() {
  return (
    <footer className="q-footer">
      <div className="q-footer__rule" />
      <p className="q-footer__name">{COMPANY.shortName}</p>
    </footer>
  );
}
