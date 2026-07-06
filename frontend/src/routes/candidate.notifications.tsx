import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useNotificationStore } from "@/stores/useNotificationStore";
import { NOTIFICATION_ICONS } from "@/components/common/NotificationBell";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fmtRelative } from "@/utils/formatters";
import type { NotificationType } from "@/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/candidate/notifications")({
  component: NotificationsPage,
});

type Tab = "all" | "meetings" | "matches" | "applications" | "connections" | "system";

const TAB_FILTER: Record<Tab, (t: NotificationType) => boolean> = {
  all: () => true,
  meetings: (t) => t === "meeting-reminder" || t === "meeting-result",
  matches: (t) => t === "gamification" || t === "saved",
  applications: (t) =>
    t === "shortlist" || t === "interview" || t === "offer" || t === "cv-received",
  connections: (t) => t === "saved",
  system: (t) => t === "announcement" || t === "fair-reminder",
};

const TABS: { id: Tab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "meetings", label: "Meetings" },
  { id: "matches", label: "Matches" },
  { id: "applications", label: "Applications" },
  { id: "connections", label: "Connections" },
  { id: "system", label: "System" },
];

function NotificationsPage() {
  const [tab, setTab] = useState<Tab>("all");
  const notifications = useNotificationStore((s) => s.notifications);
  const markRead = useNotificationStore((s) => s.markRead);
  const markAllRead = useNotificationStore((s) => s.markAllRead);
  const navigate = useNavigate();

  const list = notifications.filter((n) => TAB_FILTER[tab](n.type));

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
          <p className="text-sm text-muted-foreground">
            All your fair activity, in one place.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={markAllRead}>
          Mark all as read
        </Button>
      </header>

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium transition",
              tab === t.id
                ? "bg-usam-primary text-white"
                : "bg-muted text-muted-foreground hover:bg-muted/70",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <ul className="divide-y divide-border rounded-xl border border-border bg-card">
        {list.length === 0 ? (
          <li className="px-6 py-12 text-center text-sm text-muted-foreground">
            Nothing here yet.
          </li>
        ) : (
          list.map((n) => {
            const Icon = NOTIFICATION_ICONS[n.type] ?? Info;
            return (
              <li key={n.id}>
                <button
                  onClick={() => {
                    markRead(n.id);
                    if (n.actionUrl) navigate({ to: n.actionUrl });
                  }}
                  className={cn(
                    "flex w-full gap-4 px-5 py-4 text-left transition hover:bg-muted/30",
                    !n.read && "bg-usam-primary/5",
                  )}
                >
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-foreground">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-foreground">
                        {n.title}
                      </p>
                      {!n.read && (
                        <span className="h-1.5 w-1.5 rounded-full bg-usam-primary" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{n.body}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {fmtRelative(n.triggeredAt)}
                    </p>
                  </div>
                </button>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
