import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutGrid,
  Compass,
  Map,
  CalendarClock,
  UserRound,
} from "lucide-react";
import { useNotificationStore } from "@/stores/useNotificationStore";
import { cn } from "@/lib/utils";

const TABS: ReadonlyArray<{
  to: string;
  label: string;
  icon: typeof LayoutGrid;
  exact?: boolean;
}> = [
  { to: "/candidate", label: "Home", icon: LayoutGrid, exact: true },
  { to: "/candidate/discover", label: "Discover", icon: Compass },
  { to: "/candidate/journey", label: "Journey", icon: Map },
  { to: "/candidate/schedule", label: "Schedule", icon: CalendarClock },
  { to: "/candidate/profile", label: "Profile", icon: UserRound },
];

/** Fixed bottom tab bar for candidates on mobile (<md). */
export function MobileBottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const unread = useNotificationStore((s) =>
    s.notifications.filter((n) => !n.read).length,
  );
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-stretch border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {TABS.map(({ to, label, icon: Icon, exact }) => {
        const active = exact ? pathname === to : pathname.startsWith(to);
        const showBadge = to === "/candidate" && unread > 0;
        return (
          <Link
            key={to}
            to={to}
            className={cn(
              "relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors",
              active ? "text-usam-primary" : "text-muted-foreground",
            )}
            aria-current={active ? "page" : undefined}
          >
            <span className="relative">
              <Icon className="h-5 w-5" aria-hidden />
              {showBadge && (
                <span
                  aria-label={`${unread} unread notifications`}
                  className="absolute -right-2 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-usam-error px-1 text-[9px] font-semibold text-white"
                >
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </span>
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
