import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  Eye,
  Users,
  CalendarCheck,
  FileText,
  Radio,
  Plus,
  Download,
  ListChecks,
  ArrowRight,
  Clock,
  Zap,
} from "lucide-react";
import { useEmployerStore, ALL_JOBS } from "@/stores/useEmployerStore";
import { useEventStore } from "@/stores/useEventStore";
import { MOCK_CANDIDATES } from "@/data/candidates";
import { StatCard } from "@/components/data-display/StatCard";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { computeMatchScore } from "@/utils/mockAI";
import { fmtRelative, fmtTime } from "@/utils/formatters";

export const Route = createFileRoute("/employer/")({
  head: () => ({ meta: [{ title: "Employer Workspace — USAM" }] }),
  component: EmployerHome,
});

function EmployerHome() {
  const event = useEventStore((s) => s.currentEvent());
  const isLive = useEventStore((s) => s.isLive());
  const { activeCompanyId, companies, leads, meetings, shortlist } = useEmployerStore();
  const company = companies.find((c) => c.id === activeCompanyId)!;
  const myJobs = useMemo(() => ALL_JOBS.filter((j) => j.companyId === activeCompanyId), [activeCompanyId]);

  const todaysMeetings = useMemo(() => {
    const today = new Date().toDateString();
    return meetings
      .filter((m) => new Date(m.slot).toDateString() === today && m.status !== "cancelled")
      .sort((a, b) => +new Date(a.slot) - +new Date(b.slot));
  }, [meetings]);

  const matchesPerJob = useMemo(() => {
    return myJobs.map((job) => {
      const matches = MOCK_CANDIDATES
        .map((c) => ({ candidate: c, score: computeMatchScore(c, job).score }))
        .filter((m) => m.score >= 65)
        .sort((a, b) => b.score - a.score);
      return { job, count: matches.length };
    });
  }, [myJobs]);

  const totalMatches = matchesPerJob.reduce((s, m) => s + m.count, 0);

  const activity = useMemo(() => {
    const items: Array<{ id: string; icon: typeof Eye; text: string; at: string }> = [];
    leads.slice(0, 6).forEach((l) => {
      const c = MOCK_CANDIDATES.find((x) => x.id === l.candidateId);
      items.push({
        id: l.id,
        icon: l.source === "booth-drop" ? FileText : Zap,
        text: l.source === "booth-drop"
          ? `${c?.name ?? "A candidate"} dropped their CV`
          : `${c?.name ?? "A candidate"} expressed interest`,
        at: l.createdAt,
      });
    });
    meetings.slice(0, 4).forEach((m) => {
      const c = MOCK_CANDIDATES.find((x) => x.id === m.candidateId);
      items.push({
        id: m.id,
        icon: CalendarCheck,
        text: `Meeting ${m.status} with ${c?.name ?? "candidate"}`,
        at: m.slot,
      });
    });
    return items.sort((a, b) => +new Date(b.at) - +new Date(a.at)).slice(0, 10);
  }, [leads, meetings]);

  const visitsToday = company ? (50 + leads.length * 3) : 0;
  const interactions = leads.length + meetings.length;

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 space-y-8">
      {/* Header */}
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Employer workspace</p>
          <h1 className="font-display text-3xl font-semibold text-foreground">
            {event.title} · {company.name}
          </h1>
        </div>
        <UsamBadge variant={isLive ? "live" : event.status === "ended" ? "neutral" : "primary"}>
          {event.status.toUpperCase()}
        </UsamBadge>
      </header>

      {/* Daily AI digest banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-usam-primary/20 bg-usam-accent-soft/60 px-5 py-3 text-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-usam-primary text-white">
            <Zap size={14} />
          </span>
          <p className="text-foreground">
            <strong>12 new candidates</strong> registered since yesterday matching your requirements.
          </p>
        </div>
        <Link to="/employer/talent/candidates" className="text-xs font-semibold text-usam-primary hover:underline">
          Review them →
        </Link>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Booth Visits" value={visitsToday} icon={Eye} />
        <StatCard label="Candidate Interactions" value={interactions} icon={Users} />
        <StatCard label="Meetings Today" value={todaysMeetings.length} icon={CalendarCheck} />
        <StatCard label="Applications Received" value={leads.length + shortlist.length} icon={FileText} />
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3">
        {isLive && (
          <Link to="/employer/booth/live">
            <UsamButton variant="primary" leftIcon={Radio}>View Booth Live</UsamButton>
          </Link>
        )}
        <Link to="/employer/talent/positions">
          <UsamButton variant="secondary" leftIcon={Plus}>Add Position</UsamButton>
        </Link>
        <Link to="/employer/talent/leads">
          <UsamButton variant="ghost" leftIcon={Download}>Download Leads</UsamButton>
        </Link>
        <Link to="/employer/talent/shortlist">
          <UsamButton variant="ghost" leftIcon={ListChecks}>View Shortlist</UsamButton>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Talent waiting */}
        <section className="lg:col-span-2 rounded-card border border-border bg-card p-6">
          <header className="flex items-baseline justify-between mb-1">
            <h2 className="font-display text-lg font-semibold">Talent waiting for you</h2>
            <Link to="/employer/talent/candidates" className="text-sm text-usam-primary hover:underline">
              View all
            </Link>
          </header>
          <p className="text-sm text-muted-foreground mb-4">
            Based on your open positions, <strong>{totalMatches}</strong> candidates match your requirements.
          </p>
          <div className="space-y-2">
            {matchesPerJob.length === 0 && (
              <p className="text-sm text-muted-foreground">Add a position to see candidate matches.</p>
            )}
            {matchesPerJob.map(({ job, count }) => (
              <div key={job.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <p className="text-sm font-medium">{job.title}</p>
                  <p className="text-xs text-muted-foreground">{count} candidate matches</p>
                </div>
                <Link
                  to="/employer/talent/candidates"
                  className="inline-flex items-center gap-1 text-sm font-medium text-usam-primary hover:underline"
                >
                  View matches <ArrowRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Today's meeting schedule */}
        <section className="rounded-card border border-border bg-card p-6">
          <header className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Today's meetings</h2>
            <Link to="/employer/operations/meetings" className="text-sm text-usam-primary hover:underline">
              All
            </Link>
          </header>
          {todaysMeetings.length === 0 ? (
            <p className="text-sm text-muted-foreground">No meetings on the calendar today.</p>
          ) : (
            <ol className="space-y-3">
              {todaysMeetings.map((m) => {
                const c = MOCK_CANDIDATES.find((x) => x.id === m.candidateId);
                return (
                  <li key={m.id} className="flex items-center gap-3">
                    <div className="flex w-14 flex-col items-center text-xs text-muted-foreground">
                      <Clock size={14} />
                      {fmtTime(m.slot)}
                    </div>
                    <UsamAvatar name={c?.name ?? "?"} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{c?.name ?? "Candidate"}</p>
                      <p className="truncate text-xs text-muted-foreground">{c?.major ?? ""}</p>
                    </div>
                    <UsamBadge variant={m.status === "confirmed" ? "success" : "neutral"}>
                      {m.status}
                    </UsamBadge>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>

      {/* Activity feed */}
      <section className="rounded-card border border-border bg-card p-6">
        <h2 className="font-display text-lg font-semibold mb-4">Recent activity</h2>
        {activity.length === 0 ? (
          <p className="text-sm text-muted-foreground">No activity yet. When candidates engage with your booth, you'll see it here.</p>
        ) : (
          <ul className="divide-y divide-border">
            {activity.map((a) => {
              const Icon = a.icon;
              return (
                <li key={a.id} className="flex items-center gap-3 py-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-usam-accent-soft text-usam-primary">
                    <Icon size={14} />
                  </span>
                  <p className="flex-1 text-sm">{a.text}</p>
                  <span className="text-xs text-muted-foreground">{fmtRelative(a.at)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
