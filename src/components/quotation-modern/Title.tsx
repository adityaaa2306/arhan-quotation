type TitleProps = {
  isoCode: string;
  page: number;
  pageCount: number;
};

export function ModernTitle({ isoCode, page, pageCount }: TitleProps) {
  return (
    <section className="qm-title">
      <div className="qm-title__row">
        <span className="qm-title__line" />
        <h2 className="qm-title__heading">QUOTATION</h2>
        <span className="qm-title__line" />
      </div>
      <p className="qm-title__page">
        Page {page} of {pageCount}
      </p>
      <p className="qm-title__iso">{isoCode}</p>
    </section>
  );
}
