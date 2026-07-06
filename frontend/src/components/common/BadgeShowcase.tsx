import { Lock } from "lucide-react";
import { BADGE_DEFINITIONS } from "@/lib/badges";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface Props {
  earnedIds: string[];
  earnedAtMap?: Record<string, string>;
  className?: string;
  size?: "sm" | "md";
}

export function BadgeShowcase({
  earnedIds,
  earnedAtMap,
  className,
  size = "md",
}: Props) {
  const earned = new Set(earnedIds);
  const dim = size === "sm" ? "h-10 w-10 text-base" : "h-14 w-14 text-xl";
  return (
    <TooltipProvider delayDuration={150}>
      <div className={cn("flex flex-wrap gap-3", className)}>
        {BADGE_DEFINITIONS.map((b) => {
          const isEarned = earned.has(b.id);
          return (
            <Tooltip key={b.id}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    "relative inline-flex shrink-0 items-center justify-center rounded-xl border transition",
                    dim,
                    isEarned
                      ? "border-usam-gold/60 bg-usam-gold/10 text-usam-primary shadow-sm hover:scale-105"
                      : "border-border bg-muted/40 text-muted-foreground grayscale",
                  )}
                  aria-label={b.label}
                >
                  <span aria-hidden>{b.icon}</span>
                  {!isEarned && (
                    <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-background/60">
                      <Lock className="h-4 w-4" />
                    </span>
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-[220px] text-xs">
                <p className="font-semibold">{b.label}</p>
                <p className="mt-0.5 text-muted-foreground">{b.description}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {isEarned
                    ? earnedAtMap?.[b.id]
                      ? `Earned ${earnedAtMap[b.id]}`
                      : "Earned"
                    : `To unlock: ${b.condition}`}
                </p>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
}
