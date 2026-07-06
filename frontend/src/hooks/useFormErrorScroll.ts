import { useCallback, useRef } from "react";

/**
 * Returns a ref to attach to a <form> and a `scrollToFirstError` helper.
 *
 * After validation fails, call `scrollToFirstError()`:
 * - Finds the first descendant with `[data-invalid="true"]` (set by <ValidatedField>).
 * - Scrolls it into view (smooth, or instant under reduced-motion).
 * - Focuses its input/textarea/select so the next keystroke targets the bad field.
 * - Falls back to focusing the root if no native control is inside (e.g. custom widgets).
 *
 * The matching <ValidatedField> renders the error text with `role="alert"`, so
 * once it appears in the DOM screen readers announce it without extra work here.
 */
export function useFormErrorScroll<T extends HTMLFormElement = HTMLFormElement>() {
  const formRef = useRef<T | null>(null);

  const scrollToFirstError = useCallback(() => {
    const root = formRef.current;
    if (!root) return false;
    const first = root.querySelector<HTMLElement>('[data-invalid="true"]');
    if (!first) return false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    first.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "center",
    });
    const focusable = first.querySelector<HTMLElement>(
      "input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex='-1'])",
    );
    if (focusable) {
      focusable.focus({ preventScroll: true });
    } else {
      // Make the container itself focusable as a fallback so assistive tech lands on it.
      if (!first.hasAttribute("tabindex")) first.setAttribute("tabindex", "-1");
      first.focus({ preventScroll: true });
    }
    return true;
  }, []);

  return { formRef, scrollToFirstError };
}
