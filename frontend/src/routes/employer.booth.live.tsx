import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Eye,
  FileText,
  MessageCircle,
  Calendar,
  Filter,
  Download,
  Send,
  CheckCircle2,
  Star,
} from "lucide-react";
import { useEmployerStore, ALL_JOBS, ALL_RECRUITERS } from "@/stores/useEmployerStore";
import { useEventStore } from "@/stores/useEventStore";
import { useFeatureGate } from "@/utils/featureGates";
import { MOCK_CANDIDATES } from "@/data/candidates";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { Chip } from "@/components/usam/Chip";
import { computeMatchScore } from "@/utils/mockAI";
import { fmtRelative } from "@/utils/formatters";
import { useUIStore } from "@/stores/useUIStore";

export const Route = createFileRoute("/employer/booth/live")({
  head: () => ({ meta: [{ title: "Booth Live — USAM" }] }),
  component: BoothLive,
});

function BoothLive() {
  const allowed = useFeatureGate("booth.live_view");
  const setStatus = useEventStore((s) => s.setEventStatus);
  const eventId = useEventStore((s) => s.activeEventId);
  const { activeCompanyId, boothLive, toggleBoothLive, leads, meetings, recruiters } = useEmployerStore();
  const myRecruiters = recruiters.filter((r) => r.companyId === activeCompanyId);
  const myJobs = ALL_JOBS.filter((j) => j.companyId === activeCompanyId);
  const [tab, setTab] = useState<"cvs" | "chat" | "meetings">("cvs");
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [filterUnreviewed, setFilterUnreviewed] = useState(false);
  const addToast = useUIStore((s) => s.addToast);

  // simulate live visitors (subset of candidates)
  const liveVisitors = useMemo(() => {
    return MOCK_CANDIDATES.slice(0, 6).map((c, i) => ({
      candidate: c,
      timeInBooth: (i + 1) * 90, // seconds
    })).sort((a, b) => b.timeInBooth - a.timeInBooth);
  }, []);

  // top skills word cloud
  const topSkills = useMemo(() => {
    const counts: Record<string, number> = {};
    liveVisitors.forEach((v) => v.candidate.skills.forEach((s) => (counts[s] = (counts[s] ?? 0) + 1)));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 12);
  }, [liveVisitors]);

  if (!allowed) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h1 className="font-display text-2xl font-semibold">Booth live view is locked</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This view opens automatically when the fair goes live.
        </p>
        <UsamButton
          className="mt-6"
          variant="secondary"
          onClick={() => setStatus(eventId, "live")}
        >
          Simulate: set fair to LIVE
        </UsamButton>
      </div>
    );
  }

  const cvLeads = leads.filter((l) => (filterUnreviewed ? l.status === "new" : true) && l.source === "booth-drop");

  return (
    <div className="mx-auto max-w-[1500px] px-6 py-6">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold">Booth — Live</h1>
          <p className="text-sm text-muted-foreground">Real-time view of candidate activity at your booth.</p>
        </div>
        <UsamBadge variant="live">LIVE</UsamBadge>
      </header>

      <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)_320px]">
        {/* Left — Visitors */}
        <aside className="rounded-card border border-border bg-card p-4">
          <header className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold">In your booth right now</h2>
            <UsamBadge variant="primary">{liveVisitors.length}</UsamBadge>
          </header>
          <ul className="space-y-2">
            {liveVisitors.map((v) => (
              <li key={v.candidate.id} className="rounded-lg border border-border p-3">
                <div className="flex items-center gap-2">
                  <UsamAvatar name={v.candidate.name} size="sm" showOnline />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{v.candidate.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{v.candidate.university} · {v.candidate.major}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{Math.round(v.timeInBooth / 60)}m</span>
                </div>
                <div className="mt-2 flex gap-2">
                  <button className="flex-1 rounded-md border border-border px-2 py-1 text-xs hover:bg-muted">
                    View profile
                  </button>
                  <button
                    className="flex-1 rounded-md bg-usam-primary px-2 py-1 text-xs text-white hover:bg-usam-primary-hover"
                    onClick={() => { setTab("chat"); setActiveChat(v.candidate.id); }}
                  >
                    Start chat
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </aside>

        {/* Center — Interactions */}
        <section className="rounded-card border border-border bg-card">
          <nav className="flex items-center gap-1 border-b border-border px-4">
            {([
              ["cvs", "CVs Received", FileText],
              ["chat", "Chat Messages", MessageCircle],
              ["meetings", "Meeting Requests", Calendar],
            ] as const).map(([id, label, Icon]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex items-center gap-1.5 border-b-2 px-3 py-3 text-sm font-medium ${
                  tab === id ? "border-usam-primary text-usam-primary" : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon size={14} /> {label}
              </button>
            ))}
          </nav>
          <div className="p-4">
            {tab === "cvs" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs">
                    <Filter size={12} />
                    <button
                      onClick={() => setFilterUnreviewed((f) => !f)}
                      className={`rounded-full px-3 py-1 ${filterUnreviewed ? "bg-usam-primary text-white" : "border border-border"}`}
                    >
                      Unreviewed only
                    </button>
                  </label>
                  <UsamButton variant="ghost" size="sm" leftIcon={Download}>Export all CVs</UsamButton>
                </div>
                {cvLeads.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">No CV drops yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {cvLeads.map((l) => {
                      const c = MOCK_CANDIDATES.find((x) => x.id === l.candidateId);
                      if (!c) return null;
                      return (
                        <li key={l.id} className="rounded-lg border border-border p-3">
                          <div className="flex items-start gap-3">
                            <UsamAvatar name={c.name} />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-medium">{c.name}</p>
                                <span className="text-xs text-muted-foreground">{fmtRelative(l.createdAt)}</span>
                              </div>
                              <p className="text-xs text-muted-foreground">{c.university} · {c.major}</p>
                              {l.recruiterNotes && (
                                <p className="mt-2 rounded bg-muted/50 p-2 text-xs italic">"{l.recruiterNotes}"</p>
                              )}
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                <UsamButton size="sm" variant="primary">View full profile</UsamButton>
                                <UsamButton size="sm" variant="secondary">Add to shortlist</UsamButton>
                                <UsamButton size="sm" variant="ghost">Request meeting</UsamButton>
                                <UsamButton size="sm" variant="ghost" leftIcon={CheckCircle2}>Mark reviewed</UsamButton>
                              </div>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
            {tab === "chat" && (
              <ChatPanel
                activeId={activeChat}
                setActiveId={setActiveChat}
                jobs={myJobs}
              />
            )}
            {tab === "meetings" && (
              <ul className="space-y-2">
                {meetings.filter((m) => m.status === "requested").length === 0 && (
                  <p className="py-8 text-center text-sm text-muted-foreground">No pending meeting requests.</p>
                )}
                {meetings.filter((m) => m.status === "requested").map((m) => {
                  const c = MOCK_CANDIDATES.find((x) => x.id === m.candidateId);
                  return (
                    <li key={m.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                      <div className="flex items-center gap-3">
                        <UsamAvatar name={c?.name ?? "?"} />
                        <div>
                          <p className="text-sm font-medium">{c?.name}</p>
                          <p className="text-xs text-muted-foreground">Prefers {new Date(m.slot).toLocaleString()}</p>
                        </div>
                      </div>
                      <UsamButton size="sm" variant="primary" onClick={() => addToast({ title: "Meeting confirmed", variant: "success" })}>
                        Confirm
                      </UsamButton>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Right — Live Stats */}
        <aside className="space-y-3">
          <div className="rounded-card border border-border bg-card p-4">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Booth status</p>
            <button
              onClick={toggleBoothLive}
              className={`w-full rounded-lg py-3 font-display text-lg font-semibold transition ${
                boothLive ? "bg-usam-success text-white" : "bg-muted text-foreground"
              }`}
            >
              {boothLive ? "OPEN" : "CLOSED"}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Stat label="Visitors" value={liveVisitors.length} icon={Eye} />
            <Stat label="CVs" value={cvLeads.length} icon={FileText} />
            <Stat label="Messages" value={3} icon={MessageCircle} />
            <Stat label="Meetings" value={meetings.length} icon={Calendar} />
          </div>

          <div className="rounded-card border border-border bg-card p-4">
            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Active recruiters</p>
            <div className="flex -space-x-2">
              {myRecruiters.map((r) => (
                <UsamAvatar key={r.id} name={r.name} src={r.avatarUrl} showOnline onlineStatus={r.isOnline ? "online" : "offline"} />
              ))}
              {myRecruiters.length === 0 && (
                <p className="text-xs text-muted-foreground">No recruiters online.</p>
              )}
            </div>
          </div>

          <div className="rounded-card border border-border bg-card p-4">
            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Top skills today</p>
            <div className="flex flex-wrap gap-1.5">
              {topSkills.map(([skill, count]) => (
                <span
                  key={skill}
                  className="rounded-full bg-usam-accent-soft px-2 py-1 text-usam-primary"
                  style={{ fontSize: 10 + count * 2 }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
      {/* avoid unused warnings */}
      <Star className="hidden" />
      {ALL_RECRUITERS.length === 0 && null}
    </div>
  );
}

function Stat({ label, value, icon: Icon }: { label: string; value: number; icon: typeof Eye }) {
  return (
    <div className="rounded-card border border-border bg-card p-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
        <Icon size={12} className="text-usam-primary" />
      </div>
      <p className="mt-1 font-display text-2xl font-semibold">{value}</p>
    </div>
  );
}

function ChatPanel({
  activeId,
  setActiveId,
  jobs,
}: {
  activeId: string | null;
  setActiveId: (id: string) => void;
  jobs: ReturnType<typeof Array>;
}) {
  const visitors = MOCK_CANDIDATES.slice(0, 4);
  const active = visitors.find((v) => v.id === activeId) ?? visitors[0];
  const [msg, setMsg] = useState("");
  const addToast = useUIStore((s) => s.addToast);
  const job = (jobs as unknown as Array<{ id: string; title: string; requiredSkills: string[] }>)[0];
  const breakdown = job ? computeMatchScore(active, job as never) : null;

  return (
    <div className="grid grid-cols-[180px_1fr] gap-3">
      <ul className="space-y-1 border-r border-border pr-3">
        {visitors.map((v) => (
          <li key={v.id}>
            <button
              onClick={() => setActiveId(v.id)}
              className={`flex w-full items-center gap-2 rounded-md p-2 text-left text-xs ${
                v.id === active?.id ? "bg-usam-accent-soft" : "hover:bg-muted"
              }`}
            >
              <UsamAvatar name={v.name} size="xs" />
              <span className="truncate">{v.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="flex h-[420px] flex-col">
        <div className="rounded-lg bg-usam-accent-soft/60 p-3 text-xs">
          <p className="font-medium">{active?.name} · {active?.university} · {active?.major} {active?.graduationYear}</p>
          {breakdown && job && (
            <p className="text-muted-foreground">
              Match for {job.title}: <strong>{breakdown.score}%</strong> ·
              Has: {breakdown.strengths.slice(0, 3).join(", ") || "—"} ·
              Missing: {breakdown.gaps.slice(0, 2).join(", ") || "—"}
            </p>
          )}
        </div>
        <div className="flex-1 space-y-2 overflow-y-auto py-3">
          <ChatBubble side="them">Hi! I'm interested in your engineering roles.</ChatBubble>
          <ChatBubble side="me">Glad you stopped by. What stack are you strongest in?</ChatBubble>
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!msg.trim()) return;
            addToast({ title: "Reply sent", variant: "success" });
            setMsg("");
          }}
        >
          <input
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            placeholder="Reply..."
            className="flex-1 rounded-lg border border-border px-3 py-2 text-sm"
          />
          <UsamButton type="submit" variant="primary" leftIcon={Send}>Send</UsamButton>
        </form>
      </div>
    </div>
  );
}

function ChatBubble({ side, children }: { side: "me" | "them"; children: React.ReactNode }) {
  return (
    <div className={`flex ${side === "me" ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
        side === "me" ? "bg-usam-primary text-white" : "bg-muted"
      }`}>
        {children}
      </div>
    </div>
  );
}
