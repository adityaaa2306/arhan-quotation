import { useLayoutEffect, useRef } from "react";
import { GENERAL_TERMS, type GeneralTerm } from "../../data/company";

type Props = {
  start?: number;
  end?: number;
  showHeading?: boolean;
};

function TermBody({ term }: { term: GeneralTerm }) {
  return (
    <>
      {term.body ? <p>{term.body}</p> : null}
      {term.clauses?.map((clause) => (
        <p
          key={clause.label}
          className={clause.columnStart ? "atpl-gterms__clause atpl-gterms__clause--col" : "atpl-gterms__clause"}
        >
          <span className="atpl-gterms__mark">({clause.label})</span> {clause.text}
          {clause.lines?.map((line) => (
            <span key={line} className="atpl-gterms__line">
              {line}
            </span>
          ))}
        </p>
      ))}
    </>
  );
}

function fitTermsToPage(list: HTMLOListElement) {
  const page = list.closest(".a4-page");
  if (!(page instanceof HTMLElement) || !list.closest(".q-document")) return;
  list.style.fontSize = "";
  const foot = page.querySelector(".atpl-foot");
  const tooTall = () => {
    const limit = foot ? foot.getBoundingClientRect().top : page.getBoundingClientRect().bottom;
    return list.getBoundingClientRect().bottom > limit - 6;
  };
  if (!tooTall()) return;
  const px = Number.parseFloat(getComputedStyle(list).fontSize) || 8.7;
  let pt = (px * 72) / 96;
  while (pt > 5.2 && tooTall()) {
    pt = Math.round((pt - 0.1) * 10) / 10;
    list.style.fontSize = `${pt}pt`;
  }
}

export function AtplGeneralTerms({
  start = 0,
  end = GENERAL_TERMS.length,
  showHeading = true,
}: Props) {
  const items = GENERAL_TERMS.slice(start, end);
  const listRef = useRef<HTMLOListElement>(null);
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const page = list.closest(".a4-page");
    fitTermsToPage(list);
    if (!(page instanceof HTMLElement)) return;
    const observer = new ResizeObserver(() => fitTermsToPage(list));
    observer.observe(page);
    return () => observer.disconnect();
  }, [start, end, showHeading, items.length]);
  if (items.length === 0 && !showHeading) return null;

  return (
    <section className="atpl-gblock">
      {showHeading ? (
        <h3 className="atpl-gtitle">GENERAL TERMS &amp; CONDITIONS</h3>
      ) : (
        <p className="atpl-gtitle">General Terms &amp; Conditions (contd.)</p>
      )}
      {items.length > 0 ? (
        <ol className="atpl-gterms" ref={listRef}>
          {items.map((term, index) => {
            const number = start + index + 1;
            return (
              <li key={term.title}>
                <strong>
                  {number}. {term.title}
                </strong>
                <TermBody term={term} />
              </li>
            );
          })}
        </ol>
      ) : null}
    </section>
  );
}

export function AtplGeneralTermsMeasure() {
  return (
    <section className="atpl-gblock" data-measure="gtc">
      <h3 className="atpl-gtitle" data-measure="gtc-title">
        GENERAL TERMS &amp; CONDITIONS
      </h3>
      <ol className="atpl-gterms">
        {GENERAL_TERMS.map((term, index) => (
          <li key={term.title} data-measure="gtc-item">
            <strong>
              {index + 1}. {term.title}
            </strong>
            <TermBody term={term} />
          </li>
        ))}
      </ol>
    </section>
  );
}
