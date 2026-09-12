import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";

type Props = {
  text: string;
  className?: string;
  preferredPt: number;
  minPt: number;
  stepPt?: number;
  style?: CSSProperties;
};

function overflows(el: HTMLElement) {
  return el.scrollWidth - el.clientWidth > 0.5;
}

export function fitPtForWidth(
  measure: (pt: number) => number,
  available: number,
  preferredPt: number,
  minPt: number,
  stepPt = 0.5,
) {
  let size = preferredPt;
  while (size > minPt && measure(size) > available + 0.5) {
    size = Math.max(minPt, Math.round((size - stepPt) * 100) / 100);
  }
  return { size, overflow: measure(size) > available + 0.5 };
}

export function FitAmount({
  text,
  className,
  preferredPt,
  minPt,
  stepPt = 0.5,
  style,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [fontPt, setFontPt] = useState(preferredPt);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const fit = () => {
      if (!text || el.clientWidth < 2) {
        el.style.fontSize = `${preferredPt}pt`;
        setFontPt(preferredPt);
        return;
      }

      let size = preferredPt;
      el.style.fontSize = `${size}pt`;
      while (size > minPt && overflows(el)) {
        size = Math.max(minPt, Math.round((size - stepPt) * 100) / 100);
        el.style.fontSize = `${size}pt`;
      }
      setFontPt(size);
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text, preferredPt, minPt, stepPt]);

  return (
    <span
      ref={ref}
      className={className}
      style={{ ...style, fontSize: `${fontPt}pt` }}
    >
      {text}
    </span>
  );
}