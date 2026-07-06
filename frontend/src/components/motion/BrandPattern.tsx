import { cn } from "@/lib/utils";

interface BrandPatternProps {
  variant?: "hero" | "light" | "card";
  className?: string;
  /** Override the auto opacity. */
  opacity?: number;
}

const OPACITY_BY_VARIANT: Record<NonNullable<BrandPatternProps["variant"]>, number> = {
  hero: 0.12,
  light: 0.06,
  card: 0.04,
};

/**
 * USAM brand watermark — geometric stylisation of the يوسام wordmark.
 * Pure SVG strokes (NOT renderable Arabic text), tiled at 80×80, inheriting
 * currentColor so it adapts to any background. Animated via `pattern-float`.
 */
export function BrandPattern({
  variant = "light",
  opacity,
  className,
}: BrandPatternProps) {
  const o = opacity ?? OPACITY_BY_VARIANT[variant];

  // 80×80 tile: a single geometric "يوسام" mark — circle (dot of yaa),
  // crescent (waw curve), zig (sin teeth), upright (alef), and arc (mim loop).
  // No text nodes — fully decorative paths.
  const svg = encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'>
      <g fill='none' stroke='currentColor' stroke-opacity='${o}' stroke-width='1.1' stroke-linecap='round' stroke-linejoin='round'>
        <circle cx='14' cy='14' r='1.6' fill='currentColor' fill-opacity='${o}' stroke='none'/>
        <path d='M8 28 q8 -10 16 0'/>
        <path d='M30 28 l3 -4 l3 4 l3 -4 l3 4'/>
        <path d='M46 22 l0 10'/>
        <path d='M54 28 q6 -6 12 0 q-3 6 -8 4'/>
        <circle cx='40' cy='52' r='14' stroke-opacity='${o * 0.7}'/>
        <path d='M26 52 h28 M40 38 v28' stroke-opacity='${o * 0.35}'/>
      </g>
    </svg>`,
  );

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 pattern-float",
        variant === "hero" ? "text-usam-accent-soft" : "text-usam-primary",
        className,
      )}
      style={{
        backgroundImage: `url("data:image/svg+xml;utf8,${svg}")`,
        backgroundRepeat: "repeat",
        backgroundSize: "80px 80px",
      }}
    />
  );
}
