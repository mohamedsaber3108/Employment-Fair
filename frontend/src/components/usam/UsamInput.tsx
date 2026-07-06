import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

interface BaseFieldProps {
  label?: string;
  helper?: string;
  error?: string;
  success?: boolean;
}

interface UsamInputProps
  extends InputHTMLAttributes<HTMLInputElement>,
    BaseFieldProps {}

export const UsamInput = forwardRef<HTMLInputElement, UsamInputProps>(
  function UsamInput(
    { label, helper, error, success, className, id, ...props },
    ref,
  ) {
    const autoId = useId();
    const fieldId = id ?? autoId;
    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={fieldId}
            className="block text-sm font-medium text-foreground"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={!!error}
          className={cn(
            "block h-10 w-full rounded-lg border bg-white px-3 text-sm text-foreground outline-none transition-all",
            "placeholder:text-muted-foreground",
            "focus:ring-2 focus:ring-usam-primary-glow/40",
            error
              ? "border-usam-error focus:border-usam-error"
              : success
                ? "border-usam-success focus:border-usam-success"
                : "border-usam-border focus:border-usam-primary",
            "disabled:cursor-not-allowed disabled:opacity-60",
            className,
          )}
          {...props}
        />
        {error ? (
          <p className="text-xs font-medium text-usam-error">{error}</p>
        ) : helper ? (
          <p className="text-xs text-muted-foreground">{helper}</p>
        ) : null}
      </div>
    );
  },
);

interface UsamTextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement>,
    BaseFieldProps {
  showCount?: boolean;
}

export const UsamTextarea = forwardRef<HTMLTextAreaElement, UsamTextareaProps>(
  function UsamTextarea(
    {
      label,
      helper,
      error,
      success,
      showCount,
      maxLength,
      className,
      id,
      value,
      defaultValue,
      ...props
    },
    ref,
  ) {
    const autoId = useId();
    const fieldId = id ?? autoId;
    const length =
      typeof value === "string"
        ? value.length
        : typeof defaultValue === "string"
          ? defaultValue.length
          : 0;
    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={fieldId}
            className="block text-sm font-medium text-foreground"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={fieldId}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          aria-invalid={!!error}
          className={cn(
            "block min-h-[96px] w-full rounded-lg border bg-white px-3 py-2 text-sm text-foreground outline-none transition-all",
            "placeholder:text-muted-foreground",
            "focus:ring-2 focus:ring-usam-primary-glow/40",
            error
              ? "border-usam-error focus:border-usam-error"
              : success
                ? "border-usam-success focus:border-usam-success"
                : "border-usam-border focus:border-usam-primary",
            className,
          )}
          {...props}
        />
        <div className="flex items-start justify-between gap-3">
          <div className="min-h-[1rem]">
            {error ? (
              <p className="text-xs font-medium text-usam-error">{error}</p>
            ) : helper ? (
              <p className="text-xs text-muted-foreground">{helper}</p>
            ) : null}
          </div>
          {showCount && maxLength && (
            <p className="text-xs tabular-nums text-muted-foreground">
              {length}/{maxLength}
            </p>
          )}
        </div>
      </div>
    );
  },
);
