import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/**
 * Reveal-on-scroll trigger with prefers-reduced-motion safety.
 * Returns a ref to attach + a boolean `inView` that flips once when the
 * element enters the viewport. Respects user's reduced-motion preference
 * (immediately resolves true).
 */
export function useAnimateOnScroll<T extends HTMLElement = HTMLDivElement>(
  options: { threshold?: number; rootMargin?: string } = {},
) {
  const ref = useRef<T | null>(null);
  const reduce = usePrefersReducedMotion();
  const [inView, setInView] = useState(reduce);

  useEffect(() => {
    if (reduce || !ref.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      {
        threshold: options.threshold ?? 0.15,
        rootMargin: options.rootMargin ?? "0px",
      },
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [reduce, options.threshold, options.rootMargin]);

  return { ref, inView };
}
