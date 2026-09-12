import { COMPANY } from "../../data/company";
import { EmailIcon, PhoneIcon, WebIcon } from "./icons";

export function QuotationHeader() {
  return (
    <header className="q-header">
      <img
        className="q-header__logo"
        src={COMPANY.logoSrc}
        alt="Arhan Technologies"
      />
      <div className="q-header__rule" />
      <div className="q-header__details">
        <h1 className="q-header__name">{COMPANY.legalName}</h1>
        <p className="q-header__tagline">{COMPANY.tagline}</p>

        <p className="q-header__address">
          <span className="q-header__label">Corporate Office:</span>{" "}
          {COMPANY.corporateOffice}
        </p>
        <p className="q-header__address">
          <span className="q-header__label">Factory:</span> {COMPANY.factory}
        </p>

        <p className="q-header__reg">
          <span>CIN: {COMPANY.cin}</span>
          <span className="q-header__pipe" />
          <span>GSTIN: {COMPANY.gstin}</span>
          <span className="q-header__pipe" />
          <span>{COMPANY.iso}</span>
        </p>

        <div className="q-header__contact">
          <span className="q-header__contact-item">
            <PhoneIcon className="q-icon" />
            <span className="q-header__label">Contact:</span>
            {COMPANY.phone}
          </span>
          <span className="q-header__contact-item">
            <EmailIcon className="q-icon" />
            <span className="q-header__label">Email:</span>
            {COMPANY.email}
          </span>
          <span className="q-header__contact-item">
            <WebIcon className="q-icon" />
            <span className="q-header__label">Website:</span>
            {COMPANY.websites.join("  |  ")}
          </span>
        </div>
      </div>
    </header>
  );
}
