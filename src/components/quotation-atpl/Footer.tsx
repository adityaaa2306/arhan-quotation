import { COMPANY } from "../../data/company";
import { EmailIcon, PhoneIcon, WebIcon } from "../quotation/icons";

export function japanContact(logoSrc?: string) {
  if (logoSrc !== COMPANY.japanLogoSrc) return {};
  return {
    phone: COMPANY.japan.phone,
    email: COMPANY.japan.email,
    websites: COMPANY.japan.websites,
  };
}

type Props = {
  page: number;
  pageCount: number;
  phone?: string;
  email?: string;
  websites?: readonly string[];
};

const DISCLAIMER =
  "This is a system-generated quotation and thus does not require a manual signature or stamp for authentication.";

export function AtplFooter({
  page,
  pageCount,
  phone = COMPANY.phone,
  email = COMPANY.email,
  websites = COMPANY.websites,
}: Props) {
  return (
    <div className="atpl-foot">
      <p className="atpl-disclaimer">{DISCLAIMER}</p>
      <footer className="atpl-footer">
        <div className="atpl-footer__bar">
          <span className="atpl-footer__item">
            <PhoneIcon className="atpl-footer__icon" />
            {phone}
          </span>
          <span className="atpl-footer__pipe" />
          <span className="atpl-footer__item">
            <EmailIcon className="atpl-footer__icon" />
            {email}
          </span>
          <span className="atpl-footer__pipe" />
          <span className="atpl-footer__item">
            <WebIcon className="atpl-footer__icon" />
            {websites[0]}
          </span>
          <span className="atpl-footer__pipe" />
          <span className="atpl-footer__item">{websites[1]}</span>
        </div>
        <div className="atpl-footer__page">
          Page {page} of {pageCount}
        </div>
      </footer>
    </div>
  );
}
