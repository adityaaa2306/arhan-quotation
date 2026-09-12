type RemarksProps = {
  remarks: string;
};

export function Remarks({ remarks }: RemarksProps) {
  return (
    <section className="q-inline-box q-inline-box--remarks">
      <span className="q-inline-box__label">Remarks</span>
      <div className="q-inline-box__value">{remarks}</div>
    </section>
  );
}
