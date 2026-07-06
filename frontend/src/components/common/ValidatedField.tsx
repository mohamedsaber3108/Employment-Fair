import { forwardRef, useId } from "react";
import { XCircle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ValidatedFieldProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | null;
  /** Show green border + check when truthy and no error. */
  valid?: boolean;
  hint?: string;
  /** Render a textarea instead of input. */
  multiline?: boolean;
  rows?: number;
}

/**
 * USAM validated field.
 *
 * - Red border + XCircle + error text when `error` is set.
 * - Green border + CheckCircle when `valid` and no error.
 * - Shake animation on error via the `usam-field-shake` class (toggle with key remount).
 * - Pairs with `useFormErrorScroll` for scroll-to-first-error on submit.
 */
export const ValidatedField = forwardRef<HTMLInputElement, ValidatedFieldProps>(
  function ValidatedField(
    { label, error, valid, hint, multiline, rows = 4, id, className, name, ...rest },
    ref,
  ) {
    const reactId = useId();
    const fieldId = id ?? `f-${reactId}`;
    const errId = `${fieldId}-err`;
    const hintId = `${fieldId}-hint`;

    const isError = Boolean(error);
    const isValid = !isError && Boolean(valid);

    const baseInput = cn(
      "w-full rounded-md border bg-background px-3 text-sm text-foreground outline-none transition-colors",
      "placeholder:text-muted-foreground",
      "min-h-12 py-2",
      "focus-visible:ring-2 focus-visible:ring-usam-primary/30",
      isError && "border-usam-error pe-9 usam-field-shake",
      isValid && "border-usam-success pe-9",
      !isError && !isValid && "border-border focus:border-usam-primary/60",
      className,
    );

    return (
      <div
        data-field-root
        data-invalid={isError ? "true" : undefined}
        className="flex flex-col gap-1.5"
      >
        <label htmlFor={fieldId} className="text-sm font-medium text-foreground">
          {label}
        </label>
        <div className="relative">
          {multiline ? (
            <textarea
              id={fieldId}
              name={name}
              rows={rows}
              aria-invalid={isError || undefined}
              aria-describedby={cn(error && errId, hint && hintId) || undefined}
              className={baseInput}
              {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
            />
          ) : (
            <input
              id={fieldId}
              ref={ref}
              name={name}
              aria-invalid={isError || undefined}
              aria-describedby={cn(error && errId, hint && hintId) || undefined}
              className={baseInput}
              {...rest}
            />
          )}
          {isValid && (
            <CheckCircle
              aria-hidden="true"
              className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-usam-success"
            />
          )}
          {isError && (
            <XCircle
              aria-hidden="true"
              className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-usam-error"
            />
          )}
        </div>
        {hint && !error && (
          <p id={hintId} className="text-xs text-muted-foreground">
            {hint}
          </p>
        )}
        {error && (
          <p
            id={errId}
            role="alert"
            className="flex items-center gap-1.5 text-xs font-medium text-usam-error"
          >
            <XCircle aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{error}</span>
          </p>
        )}
      </div>
    );
  },
);
