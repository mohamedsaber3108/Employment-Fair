import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle,
  Info,
  Star,
  XCircle,
} from "lucide-react";
import { useUIStore } from "@/stores/useUIStore";
import { cn } from "@/lib/utils";

const VARIANT_CFG = {
  success: {
    icon: CheckCircle,
    color: "text-usam-success",
    border: "border-l-usam-success",
  },
  error: {
    icon: XCircle,
    color: "text-usam-error",
    border: "border-l-usam-error",
  },
  info: {
    icon: Info,
    color: "text-usam-primary",
    border: "border-l-usam-primary",
  },
  default: {
    icon: Info,
    color: "text-usam-primary",
    border: "border-l-usam-primary",
  },
} as const;

const MAX_VISIBLE = 4;

/**
 * Reads toastQueue from useUIStore. Auto-dismiss is handled by the store
 * (4s, see useUIStore.addToast). Stacks bottom-right, capped at 4 visible.
 */
export function ToastCenter() {
  const toasts = useUIStore((s) => s.toastQueue).slice(-MAX_VISIBLE);
  const dismiss = useUIStore((s) => s.dismissToast);

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[200] flex w-[360px] max-w-[calc(100vw-2rem)] flex-col gap-2">
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const cfg = VARIANT_CFG[(t.variant ?? "default") as keyof typeof VARIANT_CFG];
          const Icon = cfg.icon;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ x: 80, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 80, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className={cn(
                "pointer-events-auto flex items-start gap-3 rounded-lg border border-usam-border border-l-4 bg-white p-3 shadow-usam-md",
                cfg.border,
              )}
              onClick={() => dismiss(t.id)}
              role="status"
            >
              <Icon size={18} className={cn("mt-0.5 shrink-0", cfg.color)} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">{t.title}</p>
                {t.body && (
                  <p className="mt-0.5 text-xs text-muted-foreground">{t.body}</p>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

/** Celebration toast preset — uses gold border + Star icon. */
export const celebrationToastIcon = Star;
export const celebrationToastWarning = AlertTriangle;
