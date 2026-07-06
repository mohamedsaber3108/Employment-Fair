import { Search } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuthStore } from "@/stores/useAuthStore";
import { initials } from "@/utils/formatters";
import { NotificationBell } from "@/components/common/NotificationBell";
import { PointsWidgetCompact } from "@/components/common/PointsWidget";
import { CommandPalette } from "@/components/common/CommandPalette";
import { useEffect, useState } from "react";

/** In-app top bar — search, points, notifications, account chip. */
export function TopBar() {
  const user = useAuthStore((s) => s.currentUser);
  const isCandidate = user?.role === "candidate";
  const [isMac, setIsMac] = useState(true);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
  }, []);

  const openPalette = () => {
    const event = new KeyboardEvent("keydown", {
      key: "k",
      metaKey: true,
      ctrlKey: true,
      bubbles: true,
    });
    document.dispatchEvent(event);
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border bg-background/90 px-6 backdrop-blur">
      <button
        type="button"
        onClick={openPalette}
        aria-label="Open search"
        className="flex max-w-md flex-1 items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 text-left text-sm text-muted-foreground transition-colors hover:border-usam-primary/40"
      >
        <Search className="h-4 w-4" aria-hidden="true" />
        <span className="flex-1">Search the fair…</span>
        <kbd className="hidden items-center gap-1 rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-flex">
          {isMac ? "⌘" : "Ctrl"} K
        </kbd>
      </button>
      <div className="flex items-center gap-3">
        {isCandidate && <PointsWidgetCompact />}
        <NotificationBell />
        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-usam-primary text-xs text-white">
            {initials(user?.displayName ?? "GU")}
          </AvatarFallback>
        </Avatar>
      </div>
      <CommandPalette />
    </header>
  );
}
