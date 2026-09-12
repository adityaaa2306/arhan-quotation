import { GREY_STOPS, greyAt, type GreyStop } from "../../data/greys";

type GreySliderProps = {
  position: number;
  hex: string;
  onChange: (position: number, hex: string) => void;
};

export function GreySlider({ position, hex, onChange }: GreySliderProps) {
  const setPosition = (next: number) => onChange(next, greyAt(next));
  const pickStop = (index: number, stop: GreyStop) => {
    onChange(index / (GREY_STOPS.length - 1), stop.hex);
  };

  return (
    <section className="grey-slider">
      <div className="grey-slider__head">
        <h3>Quotation grey</h3>
        <span className="grey-slider__hex">{hex}</span>
      </div>
      <input
        className="grey-slider__range"
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={position}
        aria-label="Quotation grey from light to dark"
        onChange={(event) => setPosition(Number(event.target.value))}
      />
      <div className="grey-slider__stops">
        {GREY_STOPS.map((stop, index) => (
          <button
            key={stop.hex}
            type="button"
            className={`grey-slider__swatch${hex.toUpperCase() === stop.hex.toUpperCase() ? " is-active" : ""}`}
            style={{ background: stop.hex }}
            title={`${stop.name} ${stop.hex}`}
            aria-label={`${stop.name} ${stop.hex}`}
            onClick={() => pickStop(index, stop)}
          />
        ))}
      </div>
      <ol className="grey-slider__legend">
        {GREY_STOPS.map((stop) => (
          <li key={stop.hex}>
            <span>{stop.name}</span>
            <code>{stop.hex}</code>
          </li>
        ))}
      </ol>
    </section>
  );
}
