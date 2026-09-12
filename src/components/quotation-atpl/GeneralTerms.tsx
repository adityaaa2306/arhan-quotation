import { GENERAL_TERMS } from "../../data/company";

type Props = {
  start?: number;
  end?: number;
  showHeading?: boolean;
};

export function AtplGeneralTerms({
  start = 0,
  end = GENERAL_TERMS.length,
  showHeading = true,
}: Props) {
  const items = GENERAL_TERMS.slice(start, end);
  if (items.length === 0 && !showHeading) return null;

  return (
    <section className="atpl-gblock">
      {showHeading ? (
        <h3 className="atpl-gtitle">GENERAL TERMS &amp; CONDITIONS</h3>
      ) : (
        <p className="atpl-gtitle">General Terms &amp; Conditions (contd.)</p>
      )}
      {items.length > 0 ? (
        <ol className="atpl-gterms">
          {items.map((term, index) => {
            const number = start + index + 1;
            return (
              <li key={term.title} data-gtc-item={number}>
                <strong>
                  {number}. {term.title}:
                </strong>{" "}
                {term.body}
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
              {index + 1}. {term.title}:
            </strong>{" "}
            {term.body}
          </li>
        ))}
      </ol>
    </section>
  );
}
