type AmountInWordsProps = {
  words: string;
};

export function AmountInWords({ words }: AmountInWordsProps) {
  return (
    <section className="q-inline-box">
      <span className="q-inline-box__label">Amount In Words</span>
      <div className="q-inline-box__value">{words}</div>
    </section>
  );
}
