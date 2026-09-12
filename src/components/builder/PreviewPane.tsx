import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

type PreviewPaneProps = {
  children: ReactNode;
  syncKey?: boolean | string | number;
};

const A4_WIDTH_PX = (210 * 96) / 25.4;
const MOBILE_QUERY = "(max-width: 860px)";
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2.5;

function clampZoom(value: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(value * 100) / 100));
}

export function PreviewPane({ children, syncKey }: PreviewPaneProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const pinchRef = useRef<number | null>(null);
  const [fitScale, setFitScale] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [sheetHeight, setSheetHeight] = useState(0);
  const scale = fitScale * zoom;

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const sheet = sheetRef.current;
    if (!viewport || !sheet) return;

    const update = () => {
      if (window.matchMedia("print").matches) return;
      const mobile = window.matchMedia(MOBILE_QUERY).matches;
      const gutter = mobile ? 0 : 16;
      const available = Math.max(1, viewport.clientWidth - gutter);
      setFitScale(available / A4_WIDTH_PX);
      setSheetHeight(sheet.scrollHeight);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(viewport);
    observer.observe(sheet);
    window.addEventListener("resize", update);
    window.addEventListener("beforeprint", update);
    window.addEventListener("afterprint", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("beforeprint", update);
      window.removeEventListener("afterprint", update);
    };
  }, [children, syncKey]);

  const applyZoom = useCallback(
    (nextZoom: number, origin?: { x: number; y: number }) => {
      const viewport = viewportRef.current;
      const clamped = clampZoom(nextZoom);
      if (!viewport || clamped === zoom) {
        setZoom(clamped);
        return;
      }

      const oldScale = fitScale * zoom;
      const newScale = fitScale * clamped;
      if (oldScale > 0 && newScale > 0) {
        const rect = viewport.getBoundingClientRect();
        const pointX = origin?.x ?? rect.left + viewport.clientWidth / 2;
        const pointY = origin?.y ?? rect.top + viewport.clientHeight / 2;
        const left = viewport.scrollLeft + (pointX - rect.left);
        const top = viewport.scrollTop + (pointY - rect.top);
        const ratio = newScale / oldScale;
        const nextLeft = left * ratio - (pointX - rect.left);
        const nextTop = top * ratio - (pointY - rect.top);
        requestAnimationFrame(() => {
          viewport.scrollLeft = nextLeft;
          viewport.scrollTop = nextTop;
        });
      }
      setZoom(clamped);
    },
    [fitScale, zoom],
  );

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const onNativeWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const step = event.deltaY > 0 ? -0.12 : 0.12;
      applyZoom(zoom + step, { x: event.clientX, y: event.clientY });
    };

    const onNativeTouchMove = (event: TouchEvent) => {
      if (event.touches.length !== 2 || pinchRef.current == null) return;
      event.preventDefault();
      const a = event.touches[0];
      const b = event.touches[1];
      const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      const ratio = distance / pinchRef.current;
      pinchRef.current = distance;
      applyZoom(zoom * ratio, {
        x: (a.clientX + b.clientX) / 2,
        y: (a.clientY + b.clientY) / 2,
      });
    };

    viewport.addEventListener("wheel", onNativeWheel, { passive: false });
    viewport.addEventListener("touchmove", onNativeTouchMove, { passive: false });
    return () => {
      viewport.removeEventListener("wheel", onNativeWheel);
      viewport.removeEventListener("touchmove", onNativeTouchMove);
    };
  }, [applyZoom, zoom]);

  const onTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 2) {
      pinchRef.current = null;
      return;
    }
    const [a, b] = [event.touches[0], event.touches[1]];
    pinchRef.current = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  };

  const onTouchEnd = () => {
    pinchRef.current = null;
  };

  const visualWidth = A4_WIDTH_PX * scale;
  const visualHeight = sheetHeight * scale;
  const sheetStyle = {
    "--preview-scale": String(scale),
  } as CSSProperties;

  return (
    <div className="preview-stage">
      <div className="preview-zoom-bar no-print">
        <button
          type="button"
          className="btn btn--ghost"
          aria-label="Zoom out"
          onClick={() => applyZoom(zoom - 0.15)}
        >
          −
        </button>
        <span className="preview-zoom-bar__value">{Math.round(zoom * 100)}%</span>
        <button
          type="button"
          className="btn btn--ghost"
          aria-label="Zoom in"
          onClick={() => applyZoom(zoom + 0.15)}
        >
          +
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => applyZoom(1)}
        >
          Fit
        </button>
      </div>
      <div
        className="preview-pane"
        ref={viewportRef}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
      >
        <div
          className="preview-scale-slot"
          style={{
            width: visualWidth || undefined,
            height: visualHeight || undefined,
          }}
        >
          <div ref={sheetRef} className="preview-scale-sheet" style={sheetStyle}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
