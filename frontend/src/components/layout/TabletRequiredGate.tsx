import { Monitor } from "lucide-react";

export function TabletRequiredGate() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background p-8 text-center sm:hidden">
      <div className="max-w-xs">
        <span className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-usam-primary/10 text-usam-primary">
          <Monitor className="h-6 w-6" aria-hidden />
        </span>
        <h1 className="font-display text-lg font-semibold text-foreground">
          Control Center requires a tablet
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Please open this dashboard on a tablet or larger screen for the full
          operational experience.
        </p>
      </div>
    </div>
  );
}
