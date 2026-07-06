import type { SVGProps } from "react";

/** USAM logotype + graduation cap mark. Currentcolor honors text color. */
export function UsamLogo({
  variant = "default",
  ...props
}: SVGProps<SVGSVGElement> & { variant?: "default" | "white" | "mark" }) {
  const stroke =
    variant === "white" ? "#ffffff" : variant === "mark" ? "currentColor" : "#0a3836";
  const text = variant === "white" ? "#ffffff" : "#0a3836";

  if (variant === "mark") {
    return (
      <svg
        viewBox="0 0 40 40"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="USAM"
        {...props}
      >
        <path
          d="M6 18 L20 11 L34 18 L20 25 Z"
          fill="none"
          stroke={stroke}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <path
          d="M12 21 V27 C12 30 16 32 20 32 C24 32 28 30 28 27 V21"
          fill="none"
          stroke={stroke}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        <path d="M34 18 V25" stroke={stroke} strokeWidth={2.2} strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 160 40"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="USAM"
      {...props}
    >
      <g transform="translate(0,0)">
        <path
          d="M6 18 L20 11 L34 18 L20 25 Z"
          fill="none"
          stroke={stroke}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <path
          d="M12 21 V27 C12 30 16 32 20 32 C24 32 28 30 28 27 V21"
          fill="none"
          stroke={stroke}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      </g>
      <text
        x="46"
        y="27"
        fontFamily="Sora, sans-serif"
        fontWeight={700}
        fontSize={22}
        letterSpacing="0.04em"
        fill={text}
      >
        USAM
      </text>
    </svg>
  );
}
