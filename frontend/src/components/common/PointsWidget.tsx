import { Trophy, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { BADGE_DEFINITIONS } from "@/lib/badges";
import { POINTS_TABLE } from "@/lib/points-table";
import { MOCK_COMPANIES } from "@/data/companies";
import { fmtRelative } from "@/utils/formatters";

interface RecentAction {
  label: string;
  points: number;
  at: string;
}

function buildRecentActions(state: ReturnType<typeof useCandidateStore.getState>): RecentAction[] {
  const compName = (id: string) =>
    MOCK_COMPANIES.find((c) => c.id === id)?.name ?? "a company";
  const fromApps: RecentAction[] = state.applications.map((a) => ({
    label: `Submitted CV to ${compName(a.companyId)}`,
    points:
      a.source === "booth-drop" ? POINTS_TABLE.cvDropped : POINTS_TABLE.cvDropped,
    at: a.createdAt,
  }));
  const fromMeetings: RecentAction[] = state.meetings.map((m) => ({
    label: `Booked meeting with ${compName(m.companyId)}`,
    points: POINTS_TABLE.meetingBooked,
    at: m.slot,
  }));
  const fromBooths: RecentAction[] = state.boothVisits.slice(-5).map((id) => ({
    label: `Visited booth ${id.replace(/^booth_/, "")}`,
    points: POINTS_TABLE.boothVisit,
    at: new Date().toISOString(),
  }));
  return [...fromApps, ...fromMeetings, ...fromBooths]
    .sort((a, b) => +new Date(b.at) - +new Date(a.at))
    .slice(0, 5);
}

/** Compact pill version — TopBar. */
export function PointsWidgetCompact() {
  const points = useCandidateStore((s) => s.profile.usamPoints);
  return (
    <Link
      to="/candidate"
      className="flex items-center gap-1.5 rounded-full border border-usam-gold/40 bg-usam-gold/10 px-2.5 py-1 text-xs font-semibold text-usam-gold transition hover:bg-usam-gold/20"
      aria-label={`${points} fair points`}
    >
      <Trophy className="h-3.5 w-3.5" />
      {points} pts
    </Link>
  );
}

/** Full panel — candidate home during fair. */
export function PointsWidgetFull() {
  const state = useCandidateStore();
  const recent = useMemo(() => buildRecentActions(state), [state]);
  const earned = new Set(state.profile.badges);
  const nextBadge = BADGE_DEFINITIONS.find((b) => !earned.has(b.id));
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-usam-gold" />
          <h3 className="text-sm font-semibold tracking-wide text-foreground">
            Fair points
          </h3>
        </div>
        <Link
          to="/candidate"
          className="inline-flex items-center gap-1 text-xs font-medium text-usam-primary hover:underline"
        >
          See leaderboard <ArrowRight className="h-3 w-3" />
        </Link>
      </header>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-3xl font-bold text-foreground">
          {state.profile.usamPoints}
        </span>
        <span className="text-xs text-muted-foreground">points this fair</span>
      </div>

      {nextBadge && (
        <div className="mt-4 rounded-md border border-usam-gold/30 bg-usam-gold/5 p-3">
          <p className="text-xs font-medium text-foreground">
            Next badge: {nextBadge.label}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {nextBadge.description}
          </p>
        </div>
      )}

      {recent.length > 0 && (
        <ul className="mt-4 space-y-2">
          {recent.map((r, i) => (
            <li
              key={i}
              className="flex items-start justify-between gap-3 border-b border-border/40 pb-2 text-xs last:border-0"
            >
              <div>
                <p className="font-medium text-foreground">+{r.points} pts</p>
                <p className="text-muted-foreground">{r.label}</p>
              </div>
              <span className="shrink-0 text-[10px] text-muted-foreground">
                {fmtRelative(r.at)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
