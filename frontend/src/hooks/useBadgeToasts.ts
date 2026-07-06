import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { Star } from "lucide-react";
import { createElement } from "react";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { BADGE_DEFINITIONS } from "@/lib/badges";

/** Subscribes to candidate badge changes and pops achievement toasts. */
export function useBadgeToasts() {
  const seen = useRef<Set<string> | null>(null);
  useEffect(() => {
    const initial = useCandidateStore.getState().profile.badges;
    seen.current = new Set(initial);
    const unsub = useCandidateStore.subscribe((state) => {
      const current = state.profile.badges;
      const ref = seen.current!;
      current.forEach((id) => {
        if (!ref.has(id)) {
          ref.add(id);
          const def = BADGE_DEFINITIONS.find((b) => b.id === id);
          toast.custom(
            (t) =>
              createElement(
                "div",
                {
                  className:
                    "flex items-center gap-3 rounded-xl border-2 border-usam-gold bg-card px-4 py-3 shadow-lg",
                  onClick: () => toast.dismiss(t),
                },
                createElement(
                  "span",
                  {
                    className:
                      "inline-flex h-9 w-9 items-center justify-center rounded-full bg-usam-gold/20 text-usam-gold animate-pulse",
                  },
                  createElement(Star, { className: "h-5 w-5 fill-current" }),
                ),
                createElement(
                  "div",
                  null,
                  createElement(
                    "p",
                    { className: "text-xs font-semibold text-foreground" },
                    `Badge Earned: ${def?.label ?? id}`,
                  ),
                  def &&
                    createElement(
                      "p",
                      { className: "text-[11px] text-muted-foreground" },
                      def.description,
                    ),
                ),
              ),
            { duration: 6000 },
          );
        }
      });
    });
    return () => unsub();
  }, []);
}
