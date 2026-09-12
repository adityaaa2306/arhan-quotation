import { COMPANY } from "../../data/company";
import { formatPreparedBy } from "../../data/quotations";
import type { PreparedBy } from "../../types/quotation";
import { EmailIcon, PhoneIcon, PinIcon, WebIcon } from "../quotation/icons";

type BannerProps = {
  quotationNumber: string;
  revision: string;
  date: string;
  reference: string;
  preparedBy: PreparedBy;
};

export function ModernHeader({
  quotationNumber,
  revision,
  date,
  reference,
  preparedBy,
}: BannerProps) {
  return (
    <header>
      <div className="qm-banner">
        <div className="qm-banner__navy">
          <div className="qm-banner__logo">
            <img src={COMPANY.logoSrc} alt="" />
          </div>
          <div className="qm-banner__copy">
            <h1 className="qm-banner__name">
              ARHAN TECHNOLOGIES
              <br />
              PVT. LTD.
            </h1>
            <p className="qm-banner__tagline">
              Professional Japanese Machine Tools Automation,
              <br />
              <span>Engineering and Technology Solutions</span>
            </p>
            <span className="qm-banner__underline" />
          </div>
        </div>
        <div className="qm-banner__red">
          <div className="qm-banner__doc">
            <h2 className="qm-banner__title">QUOTATION</h2>
            <dl className="qm-banner__meta">
              <dt>Quotation No.</dt>
              <span className="colon">:</span>
              <dd>{quotationNumber}</dd>
              <dt>Revision</dt>
              <span className="colon">:</span>
              <dd>{revision}</dd>
              <dt>Date</dt>
              <span className="colon">:</span>
              <dd>{date}</dd>
              <dt>Reference</dt>
              <span className="colon">:</span>
              <dd>{reference}</dd>
              <dt className="qm-banner__meta-top">Prepared by</dt>
              <span className="colon qm-banner__meta-top">:</span>
              <dd className="qm-banner__prepared">{formatPreparedBy(preparedBy)}</dd>
            </dl>
          </div>
        </div>
      </div>

      <div className="qm-info">
        <p className="qm-info__row">
          <PinIcon className="qm-info__icon" />
          <span>
            <span className="qm-info__label">Corporate Office:</span>{" "}
            {COMPANY.corporateOffice}
          </span>
        </p>
        <p className="qm-info__row">
          <PinIcon className="qm-info__icon" />
          <span>
            <span className="qm-info__label">Factory:</span> {COMPANY.factory}
          </span>
        </p>
        <p className="qm-info__reg">
          <span>
            <span className="qm-info__label">CIN:</span> {COMPANY.cin}
          </span>
          <span className="qm-info__pipe" />
          <span>
            <span className="qm-info__label">GSTIN:</span> {COMPANY.gstin}
          </span>
          <span className="qm-info__pipe" />
          <span>{COMPANY.iso}</span>
        </p>
        <p className="qm-info__contact">
          <span className="qm-info__item">
            <PhoneIcon className="qm-info__icon" />
            <span>
              <span className="qm-info__label">Contact:</span> {COMPANY.phone}
            </span>
          </span>
          <span className="qm-info__pipe" />
          <span className="qm-info__item">
            <EmailIcon className="qm-info__icon" />
            <span>
              <span className="qm-info__label">Email:</span> {COMPANY.email}
            </span>
          </span>
          <span className="qm-info__pipe" />
          <span className="qm-info__item">
            <WebIcon className="qm-info__icon" />
            <span>
              <span className="qm-info__label">Website:</span>{" "}
              {COMPANY.websites.join(" | ")}
            </span>
          </span>
        </p>
        <div className="qm-info__rule" />
      </div>
    </header>
  );
}
