import { useEffect, useState } from "react";
import { AtplDocument } from "./components/quotation-atpl/AtplDocument";
import { PreviewPane } from "./components/builder/PreviewPane";
import { QuotationForm } from "./components/builder/QuotationForm";
import { COMPANY } from "./data/company";
import { withRegionTerms } from "./data/commercialTerms";
import { blankQuotation, sampleLongQuotation, sampleQuotation } from "./data/quotations";
import type { QuotationData } from "./types/quotation";

const MOBILE_QUERY = "(max-width: 860px)";

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const [data, setData] = useState<QuotationData>(() => {
    const japan = params.get("template") === "atpl-japan";
    const base =
      params.get("sample") === "long"
        ? sampleLongQuotation()
        : params.has("sample")
          ? sampleQuotation()
          : blankQuotation();
    return withRegionTerms(base, japan);
  });
  const [sampleKind, setSampleKind] = useState<"blank" | "short" | "long">(
    params.get("sample") === "long"
      ? "long"
      : params.has("sample")
        ? "short"
        : "blank",
  );
  const [template, setTemplate] = useState<"atpl" | "atpl-japan">(
    params.get("template") === "atpl-japan" ? "atpl-japan" : "atpl",
  );
  const [mobilePreview, setMobilePreview] = useState(false);
  const sheetOnly = params.has("sheet");

  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY);
    const sync = () => {
      document.documentElement.classList.toggle("print-mobile", media.matches);
      if (!media.matches) setMobilePreview(false);
    };
    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      document.documentElement.classList.remove("print-mobile");
    };
  }, []);

  if (sheetOnly) {
    return (
      <div className="sheet-only">
        <AtplDocument
          data={data}
          compareOverlay={params.has("compare")}
          logoSrc={template === "atpl-japan" ? COMPANY.japanLogoSrc : undefined}
          currency={template === "atpl-japan" ? "JPY" : "INR"}
          partsTable={sampleKind === "short"}
        />
      </div>
    );
  }

  return (
    <div className={`app-shell${mobilePreview ? " app-shell--preview" : ""}`}>
      <aside className="builder-pane app-ui no-print">
        <header className="builder-pane__header">
          <div className="builder-pane__header-row">
            <div>
              <p className="builder-pane__kicker">Arhan Technologies</p>
              <h1>Quotation Builder</h1>
            </div>
            <button
              type="button"
              className="btn btn--primary mobile-only-btn"
              onClick={() => setMobilePreview(true)}
            >
              Preview
            </button>
          </div>
          <p className="builder-pane__sub">
            Milestone 1 — live A4 preview. The same HTML is used for screen and
            print.
          </p>
        </header>

        <div className="builder-pane__actions">
          <button
            type="button"
            className={`btn${template === "atpl" ? " btn--primary" : ""}`}
            onClick={() => {
              setTemplate("atpl");
              setData((current) => withRegionTerms(current, false));
            }}
          >
            ATPL India
          </button>
          <button
            type="button"
            className={`btn${template === "atpl-japan" ? " btn--primary" : ""}`}
            onClick={() => {
              setTemplate("atpl-japan");
              setData((current) => withRegionTerms(current, true));
            }}
          >
            ATPL Japan
          </button>
          <button
            type="button"
            className={`btn${sampleKind === "blank" ? " btn--primary" : ""}`}
            onClick={() => {
              setSampleKind("blank");
              setData(withRegionTerms(blankQuotation(), template === "atpl-japan"));
            }}
          >
            Blank template
          </button>
          <button
            type="button"
            className={`btn${sampleKind === "short" ? " btn--primary" : ""}`}
            onClick={() => {
              setSampleKind("short");
              setData(withRegionTerms(sampleQuotation(), template === "atpl-japan"));
            }}
          >
            Short
          </button>
          <button
            type="button"
            className={`btn${sampleKind === "long" ? " btn--primary" : ""}`}
            onClick={() => {
              setSampleKind("long");
              setData(withRegionTerms(sampleLongQuotation(), template === "atpl-japan"));
            }}
          >
            Long
          </button>
        </div>

        <QuotationForm data={data} japan={template === "atpl-japan"} onChange={setData} />
      </aside>

      <main className="preview-wrap">
        <div className="preview-toolbar app-ui no-print">
          <button
            type="button"
            className="btn mobile-only-btn"
            onClick={() => setMobilePreview(false)}
          >
            Editor
          </button>
          <span>A4 preview · 210mm × 297mm</span>
          <div className="preview-toolbar__actions">
            <button type="button" className="btn btn--primary" onClick={() => window.print()}>
              Print / PDF
            </button>
          </div>
        </div>
        <PreviewPane syncKey={`${mobilePreview}-${template}-${sampleKind}`}>
          <AtplDocument
            key={`${template}-${sampleKind}`}
            data={data}
            compareOverlay={params.has("compare")}
            logoSrc={template === "atpl-japan" ? COMPANY.japanLogoSrc : undefined}
            currency={template === "atpl-japan" ? "JPY" : "INR"}
            partsTable={sampleKind === "short"}
          />
        </PreviewPane>
      </main>
    </div>
  );
}
