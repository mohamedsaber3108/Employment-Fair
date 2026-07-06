import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CalendarCheck, ListChecks } from "lucide-react";
import { toast } from "sonner";
import { AgendaTimeline, AgendaLegend } from "@/components/agenda/AgendaTimeline";
import { IMPLEMENT_FAIR_AGENDA, type AgendaSession } from "@/data/agenda";

export const Route = createFileRoute("/fair/$eventId/program")({
  head: () => ({ meta: [{ title: "Program — Fair Hub" }] }),
  component: FairProgram,
});

function FairProgram() {
  // Simulate "today is day 1"; for live demo always show day 1 first.
  const [day, setDay] = useState(0);
  const [registered, setRegistered] = useState<Set<string>>(new Set());
  const [onlyMine, setOnlyMine] = useState(false);

  // Pick a representative "happening now" session.
  const activeId = useMemo(() => {
    const today = IMPLEMENT_FAIR_AGENDA.days[day];
    return today.sessions.find((s) => !s.isAllDay && s.type !== "ceremony")?.id;
  }, [day]);

  const toggleSession = (s: AgendaSession) => {
    setRegistered((prev) => {
      const next = new Set(prev);
      if (next.has(s.id)) {
        next.delete(s.id);
        toast("Removed from your agenda", { description: s.title });
      } else {
        next.add(s.id);
        toast.success("Added to your agenda", { description: s.title });
      }
      return next;
    });
  };

  const renderActions = (s: AgendaSession) => {
    if (onlyMine && !registered.has(s.id)) return null;
    const added = registered.has(s.id);
    return (
      <button
        onClick={() => toggleSession(s)}
        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
          added
            ? "bg-usam-primary text-white hover:bg-usam-primary-hover"
            : "border border-usam-primary/30 text-usam-primary hover:bg-usam-primary hover:text-white"
        }`}
      >
        <CalendarCheck size={12} /> {added ? "On my agenda" : "Add to my agenda"}
      </button>
    );
  };

  // Filter logic: when onlyMine, swap to a custom day with only registered sessions
  const filteredDay = useMemo(() => {
    if (!onlyMine) return null;
    const d = IMPLEMENT_FAIR_AGENDA.days[day];
    return {
      ...d,
      sessions: d.sessions.filter((s) => registered.has(s.id)),
    };
  }, [onlyMine, day, registered]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="usam-section-label text-usam-primary">FAIR PROGRAM</div>
          <h1 className="usam-page-title mt-1 text-2xl md:text-3xl">What's on today</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sessions across the Main Auditorium, Studios, and Networking Lounge.
          </p>
        </div>
        <button
          onClick={() => setOnlyMine((v) => !v)}
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
            onlyMine
              ? "border-usam-primary bg-usam-primary text-white"
              : "border-border bg-card text-foreground hover:border-usam-primary"
          }`}
        >
          <ListChecks size={14} />
          My registered sessions {registered.size > 0 && `(${registered.size})`}
        </button>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-full border border-border bg-card p-1">
          {IMPLEMENT_FAIR_AGENDA.days.map((d, i) => (
            <button
              key={d.day}
              onClick={() => setDay(i)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                day === i ? "bg-usam-primary text-white" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
        <AgendaLegend />
      </div>

      {onlyMine && filteredDay && filteredDay.sessions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <div className="font-display text-lg font-semibold">No sessions yet</div>
          <p className="mt-1 text-sm text-muted-foreground">
            Tap "Add to my agenda" on any session to start building your day.
          </p>
        </div>
      ) : (
        <AgendaTimeline
          dayIndex={day}
          activeSessionId={activeId}
          renderActions={renderActions}
          compact
        />
      )}
    </div>
  );
}
