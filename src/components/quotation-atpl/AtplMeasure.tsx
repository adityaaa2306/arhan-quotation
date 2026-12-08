import { useEffect, useLayoutEffect, useState, type ReactNode, type Ref } from "react";
import { createPortal } from "react-dom";

const MOBILE_QUERY = "(max-width: 860px)";

type Props = {
  rootRef: Ref<HTMLDivElement>;
  className?: string;
  children: ReactNode;
  onRelocate?: () => void;
};

export function AtplMeasure({ rootRef, className, children, onRelocate }: Props) {
  const [mobile, setMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia(MOBILE_QUERY).matches,
  );

  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY);
    const sync = () => setMobile(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useLayoutEffect(() => {
    onRelocate?.();
  }, [mobile, onRelocate]);

  const node = (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );

  if (mobile) return createPortal(node, document.body);
  return node;
}
