import { useEffect, useState } from "react";
import { useUIStore } from "@/stores/useUIStore";

interface MatchScoreRingProps {
  score: number; // 0–100
  size?: "sm" | "md" | "lg";
  label?: string;
}

const DIM: Record<NonNullable<MatchScoreRingProps["size"]>, number> = {
  sm: 44,
  md: 72,
  lg: 120,
};

function colorForScore(score: number): string {
  if (score >= 95) return "#c4a44a"; // gold
  if (score >= 80) return "#0a3836"; // primary
  if (score >= 60) return "#becfcf"; // accent
  return "#c6c6c5";                  // neutral
}

export function MatchScoreRing({
  score,
  size = "md",
  label = "match",
}: MatchScoreRingProps) {
  const reduce = useUIStore((s) => s.reduceMotion);
  const px = DIM[size];
  const stroke = size === "sm" ? 4 : size === "md" ? 6 : 9;
  const r = (px - stroke) / 2;
  const c = 2 * Math.PI * r;

  const target = Math.max(0, Math.min(100, Math.round(score)));
  const [display, setDisplay] = useState(reduce ? target : 0);

  useEffect(() => {
    if (reduce) {
      setDisplay(target);
      return;
    }
    const start = performance.now();
    const dur = 1200;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * target));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, reduce]);

  const offset = c * (1 - display / 100);
  const color = colorForScore(target);

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-center${reduce ? "" : " usam-ring-pop"}`}
      style={{ width: px, height: px }}
    >
      <svg width={px} height={px} className="-rotate-90">
        <circle
          cx={px / 2}
          cy={px / 2}
          r={r}
          fill="none"
          stroke="var(--usam-light)"
          strokeWidth={stroke}
        />
        <circle
          cx={px / 2}
          cy={px / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: reduce ? undefined : "stroke-dashoffset 80ms linear" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-display font-semibold leading-none text-foreground"
          style={{ fontSize: size === "sm" ? 12 : size === "md" ? 18 : 28 }}
        >
          {display}%
        </span>
        {size !== "sm" && (
          <span className="mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
