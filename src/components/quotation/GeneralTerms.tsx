import { GENERAL_TERMS } from "../../data/company";

type GeneralTermsBlockProps = {
  start?: number;
  end?: number;
  showHeading?: boolean;
};

export function GeneralTermsBlock({
  start = 0,
  end = GENERAL_TERMS.length,
  showHeading = true,
}: GeneralTermsBlockProps) {
  const items = GENERAL_TERMS.slice(start, end);
  if (items.length === 0 && !showHeading) return null;

  return (
    <section className="q-gblock">
      {showHeading ? (
        <h3 className="q-gtitle">GENERAL TERMS &amp; CONDITIONS</h3>
      ) : (
        <p className="q-gcontinue">General Terms &amp; Conditions (contd.)</p>
      )}
      {items.length > 0 ? (
        <ol className="q-gterms">
          {items.map((term, index) => {
            const number = start + index + 1;
            return (
              <li key={term.title} className="q-gterms__item" data-gtc-item={number}>
                <p>
                  <strong>
                    {number}. {term.title}:
                  </strong>{" "}
                  {term.body}
                </p>
              </li>
            );
          })}
        </ol>
      ) : null}
    </section>
  );
}

export function GeneralTermsMeasure() {
  return (
    <section className="q-gblock" data-measure="gtc">
      <h3 className="q-gtitle" data-measure="gtc-title">
        GENERAL TERMS &amp; CONDITIONS
      </h3>
      <ol className="q-gterms">
        {GENERAL_TERMS.map((term, index) => (
          <li key={term.title} className="q-gterms__item" data-measure="gtc-item">
            <p>
              <strong>
                {index + 1}. {term.title}:
              </strong>{" "}
              {term.body}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
