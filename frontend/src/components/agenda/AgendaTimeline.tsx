import { useState } from "react";
import { MapPin, Users, Ticket, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IMPLEMENT_FAIR_AGENDA,
  SESSION_TYPE_META,
  type AgendaDay,
  type AgendaSession,
} from "@/data/agenda";

interface AgendaTimelineProps {
  /** When provided, show only this day. Otherwise show day tabs. */
  dayIndex?: number;
  /** Optional render slot at the right of each session (e.g. Add-to-agenda btn). */
  renderActions?: (session: AgendaSession) => React.ReactNode;
  /** Optional flag: highlight the "active" session (used in /fair/:id/program). */
  activeSessionId?: string;
  /** Compact mode: smaller paddings, used inside the fair hub. */
  compact?: boolean;
}

function SpeakerInitials({ name }: { name: string }) {
  const initials = name
    .replace(/^[A-Za-z\.]+\s+/, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .filter(Boolean)
    .join("")
    .toUpperCase()
    .slice(0, 2);
  return (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-usam-primary/10 text-[10px] font-semibold text-usam-primary">
      {initials || "·"}
    </span>
  );
}

function SessionCard({
  session,
  isActive,
  renderActions,
  compact,
}: {
  session: AgendaSession;
  isActive?: boolean;
  renderActions?: (s: AgendaSession) => React.ReactNode;
  compact?: boolean;
}) {
  const meta = SESSION_TYPE_META[session.type];
  const [expanded, setExpanded] = useState(false);

  if (session.isAllDay) {
    return (
      <div
        className="rounded-xl border px-4 py-3 text-sm"
        style={{ background: meta.chipBg, borderColor: meta.border, color: meta.chipText }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-semibold">
            <span className="uppercase tracking-wide text-[11px]">All day</span>
            <span className="opacity-50">·</span>
            <span>{session.title}</span>
          </div>
          <div className="flex items-center gap-3 text-xs opacity-80">
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} /> {session.zone}
            </span>
            <span>{session.time}</span>
          </div>
        </div>
        <p className="mt-1 text-xs opacity-80">{session.description}</p>
      </div>
    );
  }

  return (
    <article
      className={`relative rounded-xl border bg-card transition ${
        compact ? "p-4" : "p-5"
      } ${isActive ? "shadow-md" : "hover:shadow-sm"}`}
      style={{
        borderColor: isActive ? "#0a3836" : "#e6ecec",
        borderLeftWidth: isActive ? "4px" : "1px",
      }}
    >
      {isActive && (
        <span className="absolute -top-2 left-4 inline-flex items-center gap-1 rounded-full bg-usam-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> Happening now
        </span>
      )}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span
          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold uppercase tracking-wide"
          style={{ background: meta.chipBg, color: meta.chipText }}
        >
          {meta.label}
        </span>
        <span className="inline-flex items-center gap-1 text-muted-foreground">
          <MapPin size={12} /> {session.zone}
        </span>
        {session.requiresTicket && session.capacity && (
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Users size={12} /> {session.capacity} seats
          </span>
        )}
      </div>

      <h3 className="mt-2 font-display text-[1.1rem] font-semibold leading-tight text-foreground">
        {session.title}
      </h3>

      <p className={`mt-1.5 text-sm text-muted-foreground ${expanded ? "" : "line-clamp-2"}`}>
        {session.description}
      </p>
      {session.description.length > 110 && (
        <button
          onClick={() => setExpanded((e) => !e)}
          className="mt-1 text-xs font-semibold text-usam-primary hover:underline"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}

      {session.speakers && session.speakers.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          {session.speakers.map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5 text-xs text-foreground">
              <SpeakerInitials name={s} />
              {s}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        {session.requiresTicket ? (
          <button className="inline-flex items-center gap-1 text-xs font-semibold text-usam-primary hover:underline">
            <Ticket size={12} /> Register for this session →
          </button>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
            <CheckCircle2 size={12} /> Open to all attendees
          </span>
        )}
        {renderActions?.(session)}
      </div>
    </article>
  );
}

function DayBlock({
  day,
  renderActions,
  activeSessionId,
  compact,
}: {
  day: AgendaDay;
  renderActions?: (s: AgendaSession) => React.ReactNode;
  activeSessionId?: string;
  compact?: boolean;
}) {
  return (
    <div className="relative">
      {/* timeline rail (desktop only) */}
      <div className="pointer-events-none absolute bottom-0 left-[96px] top-0 hidden w-px bg-[#d8e4e4] md:block" />
      <ul className="space-y-6">
        {day.sessions.map((s) => {
          const meta = SESSION_TYPE_META[s.type];
          return (
            <li key={s.id} className="relative md:flex md:items-start md:gap-6">
              {/* Time column */}
              <div className="hidden md:block md:w-[80px] md:shrink-0 md:pt-1 md:text-right">
                <div className="font-display text-sm font-bold text-foreground">{s.time.split(" – ")[0]}</div>
                <div className="text-[11px] text-muted-foreground">{s.time.split(" – ")[1]}</div>
              </div>
              {/* Connector dot */}
              <div className="hidden md:flex md:h-full md:w-4 md:shrink-0 md:items-start md:pt-2">
                {!s.isAllDay && (
                  <span
                    className="block h-2 w-2 rounded-full ring-4 ring-background"
                    style={{ background: meta.dot }}
                  />
                )}
              </div>
              {/* Card */}
              <div className="flex-1 min-w-0">
                <div className="mb-1 text-xs font-semibold text-muted-foreground md:hidden">{s.time}</div>
                <SessionCard
                  session={s}
                  isActive={activeSessionId === s.id}
                  renderActions={renderActions}
                  compact={compact}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function AgendaLegend() {
  const types: Array<keyof typeof SESSION_TYPE_META> = [
    "keynote",
    "panel",
    "workshop",
    "networking",
    "ceremony",
  ];
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
      {types.map((t) => {
        const m = SESSION_TYPE_META[t];
        return (
          <span key={t} className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: m.dot }} />
            {m.label}
          </span>
        );
      })}
    </div>
  );
}

export function AgendaTimeline({
  dayIndex,
  renderActions,
  activeSessionId,
  compact,
}: AgendaTimelineProps) {
  const fixedDay = typeof dayIndex === "number";
  const [tab, setTab] = useState(0);
  const idx = fixedDay ? dayIndex! : tab;
  const day = IMPLEMENT_FAIR_AGENDA.days[idx];

  return (
    <div>
      {!fixedDay && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="relative inline-flex rounded-full border border-border bg-card p-1">
            {IMPLEMENT_FAIR_AGENDA.days.map((d, i) => (
              <button
                key={d.day}
                onClick={() => setTab(i)}
                className={`relative z-10 rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  tab === i ? "text-white" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab === i && (
                  <motion.span
                    layoutId="agenda-tab-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-usam-primary"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                {d.label} · {d.date.split(", ")[1].split(" 20")[0]}
              </button>
            ))}
          </div>
          <AgendaLegend />
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={day.day}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
        >
          <DayBlock
            day={day}
            renderActions={renderActions}
            activeSessionId={activeSessionId}
            compact={compact}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
