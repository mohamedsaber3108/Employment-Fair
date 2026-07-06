import type { ComponentType, ReactNode } from "react";
import type { LucideProps } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: ReactNode;
  delta?: { value: number; positive?: boolean };
  icon?: ComponentType<LucideProps>;
  className?: string;
}

export function StatCard({ label, value, delta, icon: Icon, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-card border border-border bg-card p-5 shadow-usam-sm transition-shadow hover:shadow-usam-md",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        {Icon && <Icon className="h-4 w-4 text-usam-primary" />}
      </div>
      <div className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground">
        {value}
      </div>
      {delta && (
        <p
          className={cn(
            "mt-1 text-xs font-medium",
            delta.positive === false ? "text-usam-error" : "text-usam-success",
          )}
        >
          {delta.positive === false ? "↓" : "↑"} {Math.abs(delta.value)}% vs last period
        </p>
      )}
    </div>
  );
}
