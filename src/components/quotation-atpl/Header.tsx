import { COMPANY } from "../../data/company";

export function AtplHeader({ logoSrc = COMPANY.logoSrc }: { logoSrc?: string }) {
  const japan = logoSrc === COMPANY.japanLogoSrc;
  const office = japan ? COMPANY.japan : COMPANY;

  return (
    <header className="atpl-header">
      <div className={`atpl-banner${japan ? " atpl-banner--japan" : ""}`}>
        <span className="atpl-banner__corner" />
        <span className="atpl-banner__rule" />
        <div className="atpl-banner__brand">
          <div className="atpl-banner__logo">
            <img src={logoSrc} alt="" />
          </div>
          {japan ? (
            <p className="atpl-banner__mono">Total Japanese MONOZUKURI Solutions</p>
          ) : null}
        </div>
        <div className="atpl-banner__copy">
          <div className="atpl-banner__text">
            <h1 className="atpl-banner__name">
              {japan ? COMPANY.japan.legalName : COMPANY.legalName}
            </h1>
            <p className="atpl-banner__tagline">
              <span>
                Professional Japanese Machine Tools Automation, Engineering and Technology Solutions
              </span>
            </p>
            <div className="atpl-banner__info">
              <p className="atpl-banner__info-row">
                <span className="atpl-banner__info-label">Corporate Office:</span>{" "}
                {office.corporateOffice}
              </p>
              <p className="atpl-banner__info-row">
                <span className="atpl-banner__info-label">
                  {japan ? "Sales & Logistics Center:" : "Factory:"}
                </span>{" "}
                {japan ? COMPANY.japan.salesCenter : COMPANY.factory}
              </p>
              {japan ? (
                <p className="atpl-banner__info-reg">
                  <span>
                    <span className="atpl-banner__info-label">Contact:</span> {COMPANY.japan.phone}
                  </span>
                  <span className="atpl-banner__info-pipe">|</span>
                  <span>
                    <span className="atpl-banner__info-label">Email:</span> {COMPANY.japan.email}
                  </span>
                  <span className="atpl-banner__info-pipe">|</span>
                  <span>
                    <span className="atpl-banner__info-label">Website:</span>{" "}
                    {COMPANY.japan.websites[0]}
                  </span>
                  <span className="atpl-banner__info-pipe">|</span>
                  <span>{COMPANY.japan.websites[1]}</span>
                </p>
              ) : (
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
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
