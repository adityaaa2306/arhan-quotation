import { COMPANY } from "../../data/company";
import { EmailIcon, PhoneIcon, WebIcon } from "../quotation/icons";

export function ModernFooter() {
  return (
    <footer className="qm-footer">
      <div className="qm-footer__navy">
        <span className="qm-footer__item">
          <PhoneIcon className="qm-footer__icon" />
          {COMPANY.phone}
        </span>
        <span className="qm-footer__pipe" />
        <span className="qm-footer__item">
          <EmailIcon className="qm-footer__icon" />
          {COMPANY.email}
        </span>
        <span className="qm-footer__pipe" />
        <span className="qm-footer__item">
          <WebIcon className="qm-footer__icon" />
          {COMPANY.websites[0]}
        </span>
        <span className="qm-footer__pipe" />
        <span className="qm-footer__item">{COMPANY.websites[1]}</span>
      </div>
      <div className="qm-footer__red">{COMPANY.shortName}</div>
    </footer>
  );
}
