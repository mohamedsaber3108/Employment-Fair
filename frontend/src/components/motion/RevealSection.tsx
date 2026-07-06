"use client";
import { motion, useReducedMotion } from "framer-motion";
import type { ElementType, ReactNode } from "react";
import { useAnimateOnScroll } from "@/hooks/useAnimateOnScroll";

/** Reveal a section as it enters the viewport. Respects prefers-reduced-motion. */
export function RevealSection({
  children,
  delay = 0,
  className,
  as: As = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: ElementType;
}) {
  const reduce = useReducedMotion();
  const { ref, inView } = useAnimateOnScroll<HTMLDivElement>();
  const MotionAs = motion(As);

  if (reduce) {
    const Tag = As;
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <MotionAs
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </MotionAs>
  );
}
