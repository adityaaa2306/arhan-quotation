import { COMPANY } from "../../data/company";

export function AtplHeader({ logoSrc = COMPANY.logoSrc }: { logoSrc?: string }) {
  return (
    <header className="atpl-header">
      <div className="atpl-banner">
        <span className="atpl-banner__corner" />
        <span className="atpl-banner__rule" />
        <div className="atpl-banner__brand">
          <div className="atpl-banner__logo">
            <img src={logoSrc} alt="" />
          </div>
        </div>
        <div className="atpl-banner__copy">
          <div className="atpl-banner__text">
            <h1 className="atpl-banner__name">ARHAN TECHNOLOGIES PVT. LTD.</h1>
            <p className="atpl-banner__tagline">
              Professional Japanese Machine Tools Automation,
              <br />
              Engineering and Technology Solutions
            </p>
            <div className="atpl-banner__info">
              <p className="atpl-banner__info-row">
                <span className="atpl-banner__info-label">Corporate Office:</span>{" "}
                {COMPANY.corporateOffice}
              </p>
              <p className="atpl-banner__info-row">
                <span className="atpl-banner__info-label">Factory:</span> {COMPANY.factory}
              </p>
              <p className="atpl-banner__info-reg">
                <span>
                  <span className="atpl-banner__info-label">CIN:</span> {COMPANY.cin}
                </span>
                <span className="atpl-banner__info-pipe">|</span>
                <span>
                  <span className="atpl-banner__info-label">GSTIN:</span> {COMPANY.gstin}
                </span>
                <span className="atpl-banner__info-pipe">|</span>
                <span>{COMPANY.iso}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
