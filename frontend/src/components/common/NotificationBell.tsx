import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Bell,
  Calendar,
  Sparkles,
  BookOpen,
  Star,
  ClipboardList,
  Award,
  Users,
  Megaphone,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useNotificationStore } from "@/stores/useNotificationStore";
import type { NotificationType } from "@/types";
import { fmtRelative } from "@/utils/formatters";
import { cn } from "@/lib/utils";

const ICONS: Record<NotificationType, typeof Bell> = {
  "meeting-reminder": Calendar,
  "meeting-result": Calendar,
  "fair-reminder": Calendar,
  shortlist: Star,
  interview: ClipboardList,
  offer: Award,
  saved: Star,
  "cv-received": ClipboardList,
  announcement: Megaphone,
  gamification: Sparkles,
};

const TYPE_TINT: Partial<Record<NotificationType, string>> = {
  offer: "text-usam-gold",
  gamification: "text-usam-gold",
  interview: "text-usam-primary",
  announcement: "text-usam-primary",
};

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const notifications = useNotificationStore((s) => s.notifications);
  const markAllRead = useNotificationStore((s) => s.markAllRead);
  const markRead = useNotificationStore((s) => s.markRead);
  const unread = notifications.filter((n) => !n.read).length;
  const recent = notifications.slice(0, 5);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={`Notifications (${unread} unread)`}
        >
          <Bell
            className={cn("h-4 w-4", unread > 0 && "animate-pulse text-usam-primary")}
          />
          {unread > 0 && (
            <span className="usam-badge-pulse absolute right-1.5 top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-usam-error px-1 text-[10px] font-semibold text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[360px] p-0"
        sideOffset={8}
      >
        <header className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <h4 className="text-sm font-semibold">Notifications</h4>
          {unread > 0 && (
            <button
              onClick={markAllRead}
              className="text-[11px] font-medium text-usam-primary hover:underline"
            >
              Mark all as read
            </button>
          )}
        </header>
        <ul className="max-h-[380px] overflow-y-auto">
          {recent.length === 0 ? (
            <li className="px-4 py-8 text-center text-xs text-muted-foreground">
              You're all caught up.
            </li>
          ) : (
            recent.map((n) => {
              const Icon = ICONS[n.type] ?? Info;
              return (
                <li key={n.id}>
                  <button
                    onClick={() => {
                      markRead(n.id);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full gap-3 border-b border-border/60 px-4 py-3 text-left transition last:border-0 hover:bg-muted/40",
                      !n.read && "bg-usam-primary/5",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted",
                        TYPE_TINT[n.type] ?? "text-foreground",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-foreground">
                        {n.title}
                      </p>
                      <p className="line-clamp-2 text-xs text-muted-foreground">
                        {n.body}
                      </p>
                      <p className="mt-0.5 text-[10px] text-muted-foreground">
                        {fmtRelative(n.triggeredAt)}
                      </p>
                    </div>
                    {!n.read && (
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-usam-primary" />
                    )}
                  </button>
                </li>
              );
            })
          )}
        </ul>
        <footer className="border-t border-border px-4 py-2 text-center">
          <Link
            to="/candidate/notifications"
            onClick={() => setOpen(false)}
            className="text-xs font-medium text-usam-primary hover:underline"
          >
            View all notifications
          </Link>
        </footer>
      </PopoverContent>
    </Popover>
  );
}

export { ICONS as NOTIFICATION_ICONS };
