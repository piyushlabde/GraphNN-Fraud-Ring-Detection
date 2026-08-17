import { RefObject, useEffect, useRef, useState } from "react";

// Single IntersectionObserver entry hook. Used everywhere instead of pull-in of
// framer-motion's viewport detection, because we want one-shot fire and we want
// the actual element ref.
export function useInView<T extends Element = HTMLDivElement>(
  options: IntersectionObserverInit = { threshold: 0.18 }
) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      }
    }, options);
    obs.observe(el);
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { ref, inView } as { ref: RefObject<T>; inView: boolean };
}
