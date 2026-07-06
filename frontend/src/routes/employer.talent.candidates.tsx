import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Sparkles, LayoutGrid, Table as TableIcon, Star, Send } from "lucide-react";
import { MOCK_CANDIDATES } from "@/data/candidates";
import { useEmployerStore, ALL_JOBS } from "@/stores/useEmployerStore";
import { useEventStore } from "@/stores/useEventStore";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamDrawer } from "@/components/usam/UsamDrawer";
import { UsamInput } from "@/components/usam/UsamInput";
import { MatchScoreRing } from "@/components/usam/MatchScoreRing";
import { computeMatchScore } from "@/utils/mockAI";
import { useUIStore } from "@/stores/useUIStore";
import type { CandidateProfile } from "@/types";

export const Route = createFileRoute("/employer/talent/candidates")({
  head: () => ({ meta: [{ title: "Attendees — USAM" }] }),
  component: AttendeesPage,
});

function AttendeesPage() {
  const event = useEventStore((s) => s.currentEvent());
  const activeCompanyId = useEmployerStore((s) => s.activeCompanyId);
  const myJobs = ALL_JOBS.filter((j) => j.companyId === activeCompanyId);
  const topJob = myJobs[0];

  const [view, setView] = useState<"cards" | "table">("cards");
  const [aiMode, setAiMode] = useState(true);
  const [search, setSearch] = useState("");
  const [drawer, setDrawer] = useState<CandidateProfile | null>(null);

  const candidates = useMemo(() => {
    let list = MOCK_CANDIDATES.filter((c) =>
      [c.name, c.university, c.major, ...c.skills].join(" ").toLowerCase().includes(search.toLowerCase()),
    );
    if (aiMode && topJob) {
      list = [...list].sort((a, b) => computeMatchScore(b, topJob).score - computeMatchScore(a, topJob).score);
    }
    return list;
  }, [search, aiMode, topJob]);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold">Registered attendees</h1>
        <p className="mt-1 inline-flex rounded-full bg-usam-accent-soft px-3 py-1 text-xs text-usam-primary">
          {event.stats.registered.toLocaleString()} students registered for this fair
        </p>
      </header>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 rounded-card border border-border bg-card p-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <UsamInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, university, skill..." className="pl-9" />
        </div>
        <button
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
            aiMode ? "bg-usam-primary text-white" : "border border-border"
          }`}
          onClick={() => setAiMode((v) => !v)}
        >
          <Sparkles size={12} /> {aiMode ? "AI Suggestions" : "Browse All"}
        </button>
        <div className="flex items-center gap-1 rounded-md border border-border p-0.5">
          <button onClick={() => setView("cards")} className={`rounded p-1.5 ${view === "cards" ? "bg-muted" : ""}`}>
            <LayoutGrid size={14} />
          </button>
          <button onClick={() => setView("table")} className={`rounded p-1.5 ${view === "table" ? "bg-muted" : ""}`}>
            <TableIcon size={14} />
          </button>
        </div>
      </div>

      {view === "cards" ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {candidates.map((c) => {
            const score = topJob ? computeMatchScore(c, topJob).score : 0;
            return (
              <button key={c.id} onClick={() => setDrawer(c)} className="rounded-card border border-border bg-card p-5 text-left hover:shadow-usam-md">
                <div className="flex items-start gap-3">
                  <UsamAvatar name={c.name} size="lg" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.university}</p>
                    <p className="text-xs text-muted-foreground">{c.major} · {c.graduationYear}</p>
                  </div>
                  {topJob && <MatchScoreRing score={score} size="sm" />}
                </div>
                <div className="mt-3 flex flex-wrap gap-1">
                  {c.skills.slice(0, 4).map((s) => (
                    <UsamBadge key={s} variant="neutral">{s}</UsamBadge>
                  ))}
                </div>
                {topJob && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Match for {topJob.title}: <strong className="text-foreground">{score}%</strong>
                  </p>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">University</th>
                <th className="px-4 py-3 text-left">Major</th>
                <th className="px-4 py-3 text-left">Year</th>
                {topJob && <th className="px-4 py-3 text-left">Match</th>}
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {candidates.map((c) => {
                const score = topJob ? computeMatchScore(c, topJob).score : 0;
                return (
                  <tr key={c.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3"><div className="flex items-center gap-2"><UsamAvatar name={c.name} size="sm" />{c.name}</div></td>
                    <td className="px-4 py-3 text-muted-foreground">{c.university}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.major}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.graduationYear}</td>
                    {topJob && <td className="px-4 py-3">{score}%</td>}
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => setDrawer(c)} className="text-xs text-usam-primary hover:underline">View</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <CandidateDrawer candidate={drawer} onClose={() => setDrawer(null)} />
    </div>
  );
}

function CandidateDrawer({ candidate, onClose }: { candidate: CandidateProfile | null; onClose: () => void }) {
  const activeCompanyId = useEmployerStore((s) => s.activeCompanyId);
  const myJobs = ALL_JOBS.filter((j) => j.companyId === activeCompanyId);
  const { shortlistCandidate, inviteToInterview } = useEmployerStore();
  const addToast = useUIStore((s) => s.addToast);
  const [rating, setRating] = useState(0);

  if (!candidate) return null;

  return (
    <UsamDrawer open={!!candidate} onClose={onClose} title={candidate.name} size="lg">
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <UsamAvatar name={candidate.name} size="xl" />
          <div>
            <h2 className="font-display text-xl font-semibold">{candidate.name}</h2>
            <p className="text-sm text-muted-foreground">{candidate.university} · {candidate.major}</p>
            <p className="text-xs text-muted-foreground">Graduating {candidate.graduationYear}</p>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Skills</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {candidate.skills.map((s) => <UsamBadge key={s} variant="accent">{s}</UsamBadge>)}
          </div>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Match for your positions</p>
          <div className="space-y-2">
            {myJobs.slice(0, 3).map((job) => {
              const b = computeMatchScore(candidate, job);
              return (
                <div key={job.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <p className="text-sm font-medium">{job.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {b.strengths.length} matched / {b.gaps.length} gap
                    </p>
                  </div>
                  <MatchScoreRing score={b.score} size="sm" />
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Internal rating (private)</p>
          <div className="mt-2 flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} onClick={() => setRating(n)}>
                <Star size={20} className={n <= rating ? "fill-usam-gold text-usam-gold" : "text-muted-foreground"} />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-border pt-4">
          <UsamButton
            variant="primary"
            onClick={() => {
              shortlistCandidate(candidate.id, "saved");
              addToast({ title: "Added to shortlist", variant: "success" });
              onClose();
            }}
          >
            Add to shortlist
          </UsamButton>
          <UsamButton
            variant="secondary"
            leftIcon={Send}
            onClick={() => {
              if (myJobs[0]) {
                inviteToInterview(candidate.id, myJobs[0].id, [new Date(Date.now() + 86400000).toISOString()]);
                addToast({ title: "Interview invite sent", variant: "success" });
                onClose();
              }
            }}
          >
            Invite to meeting
          </UsamButton>
        </div>
      </div>
    </UsamDrawer>
  );
}
