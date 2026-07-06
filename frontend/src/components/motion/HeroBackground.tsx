import { useMemo } from "react";
import { BrandPattern } from "./BrandPattern";

/**
 * Layered hero background:
 *  1) Dark base (#061f1e — set on parent section)
 *  2) Three animated radial-gradient orbs (drift / scale / translate)
 *  3) BrandPattern watermark at 8% opacity (floats via pattern-float)
 *  4) 20-dot particle field (pure CSS, no library)
 *  5) Subtle grid lines (static, structural)
 */
export function HeroBackground() {
  const particles = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => {
        // Deterministic pseudo-random so SSR/CSR match.
        const seed = (i + 1) * 9301;
        const r = (n: number) => ((Math.sin(seed * n) + 1) / 2);
        return {
          left: `${(r(1) * 100).toFixed(2)}%`,
          top: `${(r(2) * 100).toFixed(2)}%`,
          dur: `${(20 + r(3) * 15).toFixed(1)}s`,
          delay: `${(r(4) * 12).toFixed(1)}s`,
          x: `${(r(5) * 30 - 15).toFixed(1)}px`,
        };
      }),
    [],
  );

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Layer 5 — grid (drawn first, sits behind orbs) */}
      <div className="absolute inset-0 hero-grid" />

      {/* Layer 2 — orbs */}
      <div className="hero-orb-1" />
      <div className="hero-orb-2" />
      <div className="hero-orb-3" />

      {/* Layer 3 — brand pattern watermark */}
      <BrandPattern variant="hero" opacity={0.08} />

      {/* Layer 4 — particle field */}
      {particles.map((p, i) => (
        <span
          key={i}
          className="hero-particle"
          style={
            {
              left: p.left,
              top: p.top,
              ["--dur" as string]: p.dur,
              ["--delay" as string]: p.delay,
              ["--x" as string]: p.x,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
