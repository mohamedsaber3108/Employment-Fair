import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Star } from "lucide-react";
import { useEmployerStore, ALL_RECRUITERS, ALL_JOBS } from "@/stores/useEmployerStore";
import { useEventStore } from "@/stores/useEventStore";
import { MOCK_CANDIDATES } from "@/data/candidates";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamDrawer } from "@/components/usam/UsamDrawer";
import { computeMatchScore } from "@/utils/mockAI";
import { useUIStore } from "@/stores/useUIStore";
import type { Meeting } from "@/types";

export const Route = createFileRoute("/employer/operations/meetings")({
  head: () => ({ meta: [{ title: "Meetings — USAM" }] }),
  component: MeetingsPage,
});

function MeetingsPage() {
  const event = useEventStore((s) => s.currentEvent());
  const { meetings, activeCompanyId } = useEmployerStore();
  const recruiters = ALL_RECRUITERS.filter((r) => r.companyId === activeCompanyId);
  const [filterRec, setFilterRec] = useState<string>("all");
  const [drawer, setDrawer] = useState<Meeting | null>(null);

  const days = useMemo(() => {
    const start = new Date(event.startDate);
    return Array.from({ length: 3 }).map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [event]);

  const slotsCol = Array.from({ length: 9 }).map((_, i) => 9 + i); // 9-17

  const grid = useMemo(() => {
    const map: Record<string, Meeting[]> = {};
    meetings
      .filter((m) => filterRec === "all" || m.recruiterId === filterRec)
      .forEach((m) => {
        const d = new Date(m.slot);
        const key = `${d.toDateString()}-${d.getHours()}`;
        (map[key] = map[key] ?? []).push(m);
      });
    return map;
  }, [meetings, filterRec]);

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-8 space-y-6">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold">Meetings</h1>
          <p className="text-sm text-muted-foreground">Fair week calendar.</p>
        </div>
        {recruiters.length > 1 && (
          <select value={filterRec} onChange={(e) => setFilterRec(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-sm">
            <option value="all">All recruiters</option>
            {recruiters.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        )}
      </header>

      <div className="overflow-x-auto rounded-card border border-border bg-card">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="w-16 px-2 py-2" />
              {days.map((d) => (
                <th key={d.toISOString()} className="px-3 py-2 text-left font-medium">
                  {d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slotsCol.map((h) => (
              <tr key={h} className="border-b border-border">
                <td className="px-2 py-2 text-muted-foreground align-top">{String(h).padStart(2, "0")}:00</td>
                {days.map((d) => {
                  const items = grid[`${d.toDateString()}-${h}`] ?? [];
                  return (
                    <td key={d.toISOString() + h} className="min-w-[180px] px-2 py-1 align-top">
                      {items.map((m) => {
                        const c = MOCK_CANDIDATES.find((x) => x.id === m.candidateId);
                        return (
                          <button
                            key={m.id}
                            onClick={() => setDrawer(m)}
                            className="mb-1 w-full rounded-md border border-usam-primary/30 bg-usam-accent-soft p-2 text-left text-xs hover:bg-usam-accent-soft/70"
                          >
                            <div className="flex items-center gap-1">
                              <UsamAvatar name={c?.name ?? "?"} size="xs" />
                              <span className="truncate">{c?.name}</span>
                            </div>
                            <p className="mt-0.5 truncate text-muted-foreground">{m.durationMinutes}min</p>
                          </button>
                        );
                      })}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <MeetingDrawer meeting={drawer} onClose={() => setDrawer(null)} />
    </div>
  );
}

function MeetingDrawer({ meeting, onClose }: { meeting: Meeting | null; onClose: () => void }) {
  const [notes, setNotes] = useState("");
  const [rating, setRating] = useState(0);
  const addToast = useUIStore((s) => s.addToast);
  if (!meeting) return null;
  const c = MOCK_CANDIDATES.find((x) => x.id === meeting.candidateId);
  const job = ALL_JOBS.find((j) => j.companyId === meeting.companyId);
  const breakdown = c && job ? computeMatchScore(c, job) : null;

  return (
    <UsamDrawer open={!!meeting} onClose={onClose} title={c?.name ?? "Meeting"} size="md">
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <UsamAvatar name={c?.name ?? "?"} size="lg" />
          <div>
            <p className="font-medium">{c?.name}</p>
            <p className="text-xs text-muted-foreground">{c?.university} · {c?.major}</p>
          </div>
        </div>

        {breakdown && job && (
          <div className="rounded-lg bg-usam-accent-soft/60 p-3 text-xs">
            <p className="mb-1 font-medium">Suggested talking points</p>
            <p>Match for {job.title}: <strong>{breakdown.score}%</strong></p>
            <p className="text-muted-foreground">Strengths: {breakdown.strengths.slice(0, 3).join(", ")}</p>
            <p className="text-muted-foreground">Gaps: {breakdown.gaps.slice(0, 3).join(", ") || "—"}</p>
          </div>
        )}

        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            className="mt-1 w-full rounded-lg border border-border bg-background p-3 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</label>
          <div className="mt-2 flex gap-2 text-xs">
            <UsamBadge variant={meeting.status === "confirmed" ? "success" : "neutral"}>{meeting.status}</UsamBadge>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Internal rating (private)</p>
          <div className="mt-1 flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} onClick={() => setRating(n)}>
                <Star size={20} className={n <= rating ? "fill-usam-gold text-usam-gold" : "text-muted-foreground"} />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-border pt-4">
          <UsamButton size="sm" variant="primary" onClick={() => { addToast({ title: "Added to shortlist", variant: "success" }); onClose(); }}>
            Add to shortlist
          </UsamButton>
          <UsamButton size="sm" variant="secondary">Invite to interview</UsamButton>
          <UsamButton size="sm" variant="ghost">Send follow-up</UsamButton>
          <UsamButton size="sm" variant="ghost">Not proceeding</UsamButton>
        </div>
      </div>
    </UsamDrawer>
  );
}
