import { useEffect, useState } from "react";
import { AtplDocument } from "./components/quotation-atpl/AtplDocument";
import { GreySlider } from "./components/builder/GreySlider";
import { PreviewPane } from "./components/builder/PreviewPane";
import { QuotationForm } from "./components/builder/QuotationForm";
import { QuotationDocument } from "./components/quotation/QuotationDocument";
import { ModernDocument } from "./components/quotation-modern/ModernDocument";
import { COMPANY } from "./data/company";
import { applyQuotationGrey, loadSavedGrey, saveGrey } from "./data/greys";
import { blankQuotation, sampleLongQuotation, sampleQuotation } from "./data/quotations";
import type { QuotationData } from "./types/quotation";

const MOBILE_QUERY = "(max-width: 860px)";

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const [data, setData] = useState<QuotationData>(() =>
    params.get("sample") === "long"
      ? sampleLongQuotation()
      : params.has("sample")
        ? sampleQuotation()
        : blankQuotation(),
  );
  const [sampleKind, setSampleKind] = useState<"blank" | "short" | "long">(
    params.get("sample") === "long"
      ? "long"
      : params.has("sample")
        ? "short"
        : "blank",
  );
  const [template, setTemplate] = useState<
    "classic" | "modern" | "atpl" | "atpl-japan"
  >(
    params.get("template") === "classic"
      ? "classic"
      : params.get("template") === "atpl"
        ? "atpl"
        : params.get("template") === "atpl-japan"
          ? "atpl-japan"
          : "modern",
  );
  const [mobilePreview, setMobilePreview] = useState(false);
  const [grey, setGrey] = useState(() => {
    const saved = loadSavedGrey();
    applyQuotationGrey(saved.hex);
    return saved;
  });
  const sheetOnly = params.has("sheet");

  useEffect(() => {
    applyQuotationGrey(grey.hex);
    saveGrey(grey.position, grey.hex);
  }, [grey]);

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
        {template === "atpl" || template === "atpl-japan" ? (
          <AtplDocument
            data={data}
            compareOverlay={params.has("compare")}
            logoSrc={template === "atpl-japan" ? COMPANY.japanLogoSrc : undefined}
            currency={template === "atpl-japan" ? "JPY" : "INR"}
            partsTable={sampleKind === "short"}
          />
        ) : template === "modern" ? (
          <ModernDocument data={data} compareOverlay={params.has("compare")} />
        ) : (
          <QuotationDocument data={data} />
        )}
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
            className={`btn${template === "classic" ? " btn--primary" : ""}`}
            onClick={() => setTemplate("classic")}
          >
            Classic template
          </button>
          <button
            type="button"
            className={`btn${template === "modern" ? " btn--primary" : ""}`}
            onClick={() => setTemplate("modern")}
          >
            Modern template
          </button>
          <button
            type="button"
            className={`btn${template === "atpl" ? " btn--primary" : ""}`}
            onClick={() => setTemplate("atpl")}
          >
            ATPL template
          </button>
          <button
            type="button"
            className={`btn${template === "atpl-japan" ? " btn--primary" : ""}`}
            onClick={() => setTemplate("atpl-japan")}
          >
            ATPL Japan
          </button>
          <button
            type="button"
            className={`btn${sampleKind === "blank" ? " btn--primary" : ""}`}
            onClick={() => {
              setSampleKind("blank");
              setData(blankQuotation());
            }}
          >
            Blank template
          </button>
          <button
            type="button"
            className={`btn${sampleKind === "short" ? " btn--primary" : ""}`}
            onClick={() => {
              setSampleKind("short");
              setData(sampleQuotation());
            }}
          >
            Short
          </button>
          <button
            type="button"
            className={`btn${sampleKind === "long" ? " btn--primary" : ""}`}
            onClick={() => {
              setSampleKind("long");
              setData(sampleLongQuotation());
            }}
          >
            Long
          </button>
        </div>

        <GreySlider
          position={grey.position}
          hex={grey.hex}
          onChange={(position, hex) => setGrey({ position, hex })}
        />

        <QuotationForm data={data} onChange={setData} />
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
          {template === "atpl" || template === "atpl-japan" ? (
            <AtplDocument
            key={`${template}-${sampleKind}`}
            data={data}
            compareOverlay={params.has("compare")}
            logoSrc={template === "atpl-japan" ? COMPANY.japanLogoSrc : undefined}
            currency={template === "atpl-japan" ? "JPY" : "INR"}
            partsTable={sampleKind === "short"}
          />
          ) : template === "modern" ? (
            <ModernDocument
              key={`modern-${sampleKind}`}
              data={data}
              compareOverlay={params.has("compare")}
            />
          ) : (
            <QuotationDocument key={`classic-${sampleKind}`} data={data} />
          )}
        </PreviewPane>
      </main>
    </div>
  );
}
