import { Globe } from "lucide-react";
import { useLocaleStore } from "@/stores/useLocaleStore";
import { cn } from "@/lib/utils";

export function LanguageToggle({
  variant = "light",
  className,
}: {
  variant?: "light" | "dark";
  className?: string;
}) {
  const locale = useLocaleStore((s) => s.locale);
  const toggle = useLocaleStore((s) => s.toggle);
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={
        locale === "en" ? "Switch to Arabic" : "التبديل إلى الإنجليزية"
      }
      className={cn(
        "inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition",
        variant === "dark"
          ? "border border-white/20 text-white hover:bg-white/10"
          : "border border-border text-foreground hover:bg-muted",
        className,
      )}
    >
      <Globe className="h-3.5 w-3.5" aria-hidden />
      <span aria-hidden>{locale === "en" ? "EN" : "AR"}</span>
      <span className="sr-only">{locale === "en" ? "English" : "Arabic"}</span>
    </button>
  );
}
