type QuotationTitleProps = {
  isoCode: string;
  page: number;
  pageCount: number;
};

export function QuotationTitle({ isoCode, page, pageCount }: QuotationTitleProps) {
  return (
    <section className="q-title">
      <div className="q-title__row">
        <h2 className="q-title__heading">QUOTATION</h2>
        <p className="q-title__page">
          Page {page} of {pageCount}
        </p>
      </div>
      <p className="q-title__iso">{isoCode}</p>
    </section>
  );
}
