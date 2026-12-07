export function AtplTitle({ isoCode }: { isoCode?: string }) {
  return (
    <section className="atpl-title">
      <div className="atpl-title__row">
        <span className="atpl-title__line" />
        <span className="atpl-title__dot" />
        <h2>QUOTATION</h2>
        <span className="atpl-title__dot" />
        <span className="atpl-title__line" />
      </div>
      {isoCode ? <p>{isoCode}</p> : null}
    </section>
  );
}
