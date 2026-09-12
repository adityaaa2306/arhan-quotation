import { COMPANY } from "../../data/company";
import { EmailIcon, PhoneIcon, WebIcon } from "../quotation/icons";

type Props = {
  page: number;
  pageCount: number;
};

export function AtplFooter({ page, pageCount }: Props) {
  return (
    <footer className="atpl-footer">
      <div className="atpl-footer__bar">
        <span className="atpl-footer__item">
          <PhoneIcon className="atpl-footer__icon" />
          {COMPANY.phone}
        </span>
        <span className="atpl-footer__pipe" />
        <span className="atpl-footer__item">
          <EmailIcon className="atpl-footer__icon" />
          {COMPANY.email}
        </span>
        <span className="atpl-footer__pipe" />
        <span className="atpl-footer__item">
          <WebIcon className="atpl-footer__icon" />
          {COMPANY.websites[0]}
        </span>
        <span className="atpl-footer__pipe" />
        <span className="atpl-footer__item">{COMPANY.websites[1]}</span>
      </div>
      <div className="atpl-footer__page">
        Page {page} of {pageCount}
      </div>
    </footer>
  );
}
