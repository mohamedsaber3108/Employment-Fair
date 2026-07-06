"use client";
import { useCountUp } from "@/hooks/useCountUp";

interface AnimatedCounterProps {
  value: number;
  durationMs?: number;
  className?: string;
  prefix?: string;
  suffix?: string;
}

export function AnimatedCounter({
  value,
  durationMs = 1400,
  className,
  prefix = "",
  suffix = "",
}: AnimatedCounterProps) {
  const n = useCountUp(value, durationMs);
  return (
    <span className={className}>
      {prefix}
      {new Intl.NumberFormat("en-US").format(n)}
      {suffix}
    </span>
  );
}
