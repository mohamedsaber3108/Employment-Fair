import { AlertCircle } from "lucide-react";

interface InlineErrorProps {
  label?: string;
  onRetry?: () => void;
}

/** Inline error state shown in place of failed content. */
export function InlineError({ label = "content", onRetry }: InlineErrorProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-card p-8 text-center"
    >
      <AlertCircle className="h-8 w-8 text-destructive" aria-hidden="true" />
      <p className="text-sm text-muted-foreground">
        Couldn't load {label}.
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex min-h-11 items-center rounded-md bg-usam-primary px-4 text-sm font-medium text-white transition-colors hover:bg-usam-primary/90"
        >
          Try again
        </button>
      )}
    </div>
  );
}
