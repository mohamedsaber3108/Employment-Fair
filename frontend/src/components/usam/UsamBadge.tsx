import type { HTMLAttributes, ReactNode } from "react";
import { Radio, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export type UsamBadgeVariant =
  | "primary"
  | "accent"
  | "success"
  | "warning"
  | "error"
  | "gold"
  | "platinum"
  | "silver"
  | "bronze"
  | "neutral"
  | "outline"
  | "live"
  | "top-candidate";

interface UsamBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: UsamBadgeVariant;
  children?: ReactNode;
}

const VARIANT: Record<UsamBadgeVariant, string> = {
  primary: "bg-usam-primary text-white",
  accent: "bg-usam-accent-soft text-usam-primary",
  success: "bg-usam-success/10 text-usam-success border border-usam-success/30",
  warning: "bg-usam-warning/10 text-usam-warning border border-usam-warning/30",
  error: "bg-usam-error/10 text-usam-error border border-usam-error/30",
  gold: "bg-usam-gold/15 text-usam-gold border border-usam-gold/40",
  platinum:
    "bg-gradient-to-r from-usam-gold/30 via-amber-200/40 to-usam-gold/30 text-usam-text-primary border border-usam-gold/50",
  silver: "bg-neutral-200 text-neutral-700 border border-neutral-300",
  bronze: "bg-amber-100 text-amber-800 border border-amber-300",
  neutral: "bg-usam-light text-usam-text-muted",
  outline: "border border-usam-border text-usam-text-primary",
  live: "bg-usam-error/10 text-usam-error border border-usam-error/40",
  "top-candidate":
    "bg-gradient-to-r from-usam-gold/20 to-usam-primary/10 text-usam-text-primary border border-usam-gold/50",
};

export function UsamBadge({
  variant = "neutral",
  className,
  children,
  ...props
}: UsamBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        VARIANT[variant],
        className,
      )}
      {...props}
    >
      {variant === "live" && (
        <>
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-usam-error opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-usam-error" />
          </span>
          <Radio size={12} aria-hidden />
        </>
      )}
      {variant === "top-candidate" && <Star size={12} className="text-usam-gold" />}
      {children}
    </span>
  );
}
