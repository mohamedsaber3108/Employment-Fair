import type { SVGProps } from "react";

/** Brand pattern overlay — tile this SVG as a background watermark at 6–8% opacity. */
export function UsamPattern(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 320 320"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      {...props}
    >
      <defs>
        <pattern
          id="usam-tile"
          x="0"
          y="0"
          width="160"
          height="160"
          patternUnits="userSpaceOnUse"
        >
          <g fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1.2">
            <circle cx="40" cy="40" r="22" />
            <circle cx="120" cy="40" r="22" />
            <circle cx="40" cy="120" r="22" />
            <circle cx="120" cy="120" r="22" />
            <path d="M40 18v44M120 18v44M40 98v44M120 98v44" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#usam-tile)" />
    </svg>
  );
}
