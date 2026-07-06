import type { ReactNode } from "react";
import { Clock } from "lucide-react";

interface ComingSoonStateProps {
  feature: string;
  message?: string;
  children?: ReactNode;
}

/** Shown when a feature is gated by event status (rule 2). */
export function ComingSoonState({ feature, message, children }: ComingSoonStateProps) {
  return (
    <div className="rounded-feature border border-dashed border-usam-primary/30 bg-usam-accent-soft/20 px-6 py-12 text-center">
      <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-usam-primary text-white">
        <Clock className="h-5 w-5" />
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold text-usam-primary">
        {feature} is not available yet
      </h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
        {message ?? "This feature unlocks once the event reaches the right stage in its lifecycle."}
      </p>
      {children}
    </div>
  );
}
