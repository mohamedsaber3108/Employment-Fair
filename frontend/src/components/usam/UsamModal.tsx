import {
  useCallback,
  useEffect,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type Size = "sm" | "md" | "lg" | "xl" | "full";

interface UsamModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  size?: Size;
  children: ReactNode;
  /** Hide the close button (rare — use only for forced flows). */
  hideClose?: boolean;
}

const WIDTH: Record<Size, string> = {
  sm: "max-w-[380px]",
  md: "max-w-[560px]",
  lg: "max-w-[760px]",
  xl: "max-w-[960px]",
  full: "max-w-[96vw]",
};

export function UsamModal({
  open,
  onClose,
  title,
  size = "md",
  hideClose,
  children,
}: UsamModalProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEventInit) => {
      if ((e as unknown as KeyboardEvent).key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey as EventListener);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey as EventListener);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const backdropClick = useCallback(
    (e: MouseEvent) => {
      if (e.target === e.currentTarget) onClose();
    },
    [onClose],
  );

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-usam-text-primary/50 p-4 backdrop-blur-sm"
          onMouseDown={backdropClick}
        >
          <motion.div
            ref={ref}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "relative w-full overflow-hidden rounded-2xl bg-white shadow-usam-xl",
              WIDTH[size],
            )}
            role="dialog"
            aria-modal="true"
          >
            {(title || !hideClose) && (
              <div className="flex items-start justify-between gap-4 border-b border-usam-border px-6 py-4">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  {title}
                </h2>
                {!hideClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="rounded-full p-1.5 text-muted-foreground hover:bg-usam-light"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            )}
            <div className="px-6 py-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
