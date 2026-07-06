import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Clock, PlayCircle, Radio, Users } from "lucide-react";
import { MOCK_SESSIONS } from "@/data/sessions";
import { useEventStore } from "@/stores/useEventStore";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { UsamButton } from "@/components/usam/UsamButton";
import { useUIStore } from "@/stores/useUIStore";
import type { Session } from "@/types";

export const Route = createFileRoute("/fair/$eventId/sessions")({
  head: () => ({ meta: [{ title: "Sessions — USAM" }] }),
  component: SessionsPage,
});

type Status = "live" | "starting-soon" | "upcoming" | "ended" | "full";

function statusOf(s: Session): Status {
  const start = new Date(s.startAt).getTime();
  const end = new Date(s.endAt).getTime();
  const now = Date.now();
  if (now >= start && now <= end) return "live";
  if (start - now > 0 && start - now < 30 * 60 * 1000) return "starting-soon";
  if (now > end) return "ended";
  if (s.registered >= s.capacity) return "full";
  return "upcoming";
}

const TYPE_OPTIONS = ["all", "keynote", "panel", "workshop", "fireside"] as const;

function SessionsPage() {
  const event = useEventStore((s) => s.currentEvent());
  const addToast = useUIStore((s) => s.addToast);
  const days = useMemo(() => {
    const start = new Date(event.startDate);
    return Array.from({ length: 3 }).map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [event.startDate]);

  const [day, setDay] = useState(0);
  const [typeFilter, setTypeFilter] = useState<(typeof TYPE_OPTIONS)[number]>("all");

  const visible = useMemo(() => {
    return MOCK_SESSIONS
      .filter((s) => typeFilter === "all" || s.type === typeFilter)
      .map((s) => ({ session: s, status: statusOf(s) }))
      .sort((a, b) => +new Date(a.session.startAt) - +new Date(b.session.startAt));
  }, [typeFilter]);

  const groups = {
    live: visible.filter((v) => v.status === "live"),
    "starting-soon": visible.filter((v) => v.status === "starting-soon"),
    upcoming: visible.filter((v) => v.status === "upcoming"),
    full: visible.filter((v) => v.status === "full"),
    ended: visible.filter((v) => v.status === "ended"),
  };

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold">Sessions</h1>
          <p className="text-sm text-muted-foreground">Live, upcoming, and on-demand programming.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TYPE_OPTIONS.map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize ${
                typeFilter === t ? "bg-usam-primary text-white" : "border border-border"
              }`}
            >
              {t === "all" ? "All types" : t}
            </button>
          ))}
        </div>
      </header>

      <nav className="mt-4 flex gap-1 border-b border-border">
        {days.map((d, i) => (
          <button
            key={i}
            onClick={() => setDay(i)}
            className={`border-b-2 px-4 py-2 text-sm font-medium transition ${
              day === i ? "border-usam-primary text-usam-primary" : "border-transparent text-muted-foreground"
            }`}
          >
            Day {i + 1} · {d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
          </button>
        ))}
      </nav>

      <div className="mt-6 space-y-6">
        <Group label="Happening now" tone="live" items={groups.live} addToast={addToast} />
        <Group label="Starting soon" tone="amber" items={groups["starting-soon"]} addToast={addToast} />
        <Group label="Upcoming today" tone="muted" items={groups.upcoming} addToast={addToast} />
        <Group label="Full — join waitlist" tone="muted" items={groups.full} addToast={addToast} />
        <Group label="Already ended" tone="muted" items={groups.ended} addToast={addToast} />
      </div>
    </div>
  );
}

function Group({
  label,
  tone,
  items,
  addToast,
}: {
  label: string;
  tone: "live" | "amber" | "muted";
  items: Array<{ session: Session; status: Status }>;
  addToast: ReturnType<typeof useUIStore.getState>["addToast"];
}) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="mb-3 inline-flex items-center gap-2 font-display text-base font-semibold">
        {tone === "live" && <Radio size={14} className="text-usam-primary" />}
        {label}
      </h2>
      <ul className="space-y-2">
        {items.map(({ session: s, status }) => (
          <li key={s.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4">
            <div className="w-24 text-sm font-medium tabular-nums text-muted-foreground">
              {new Date(s.startAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium">{s.title}</p>
                <UsamBadge variant="neutral" className="capitalize">{s.type}</UsamBadge>
                {status === "live" && <UsamBadge variant="live">● Live</UsamBadge>}
                {status === "starting-soon" && (
                  <UsamBadge variant="warning">
                    Starts in {Math.max(1, Math.round((+new Date(s.startAt) - Date.now()) / 60000))} min
                  </UsamBadge>
                )}
                {status === "full" && <UsamBadge variant="warning">Full</UsamBadge>}
              </div>
              <p className="text-xs text-muted-foreground">
                {s.speaker.name} · {s.speaker.title} · {s.room}
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Users size={11} /> {s.registered}/{s.capacity}
              </p>
            </div>
            {status === "live" && (
              <UsamButton variant="primary" leftIcon={Radio}>Join now</UsamButton>
            )}
            {status === "starting-soon" && (
              <UsamButton variant="primary" leftIcon={Clock} onClick={() => addToast({ title: "Registered", variant: "success" })}>
                Register
              </UsamButton>
            )}
            {status === "upcoming" && (
              <UsamButton variant="secondary" onClick={() => addToast({ title: "Registered", variant: "success" })}>Register</UsamButton>
            )}
            {status === "full" && (
              <UsamButton variant="secondary" onClick={() => addToast({ title: "Added to waitlist", variant: "info" })}>Join waitlist</UsamButton>
            )}
            {status === "ended" && s.recordingUrl && (
              <UsamButton variant="ghost" leftIcon={PlayCircle}>Watch recording</UsamButton>
            )}
            {status === "ended" && !s.recordingUrl && (
              <span className="text-xs text-muted-foreground">No recording</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
