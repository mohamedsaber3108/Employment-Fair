import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Lock,
  Radio,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";
import { useDashboardConfig } from "@/hooks/useDashboardConfig";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useProfileScore } from "@/hooks/useProfileScore";
import { useActiveEvent, useEventStore } from "@/stores/useEventStore";
import { useTopJobMatches } from "@/hooks/useAIMatch";
import { MOCK_COMPANIES } from "@/data/companies";
import { MOCK_SESSIONS } from "@/data/sessions";
import { MatchScoreRing } from "@/components/usam/MatchScoreRing";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { JobCard } from "@/components/common/JobCard";
import { MeetingCard } from "@/components/common/MeetingCard";
import { SessionCard } from "@/components/common/SessionCard";
import { StatCard } from "@/components/data-display/StatCard";

export const Route = createFileRoute("/candidate/")({
  head: () => ({ meta: [{ title: "Candidate Home — USAM" }] }),
  component: CandidateHome,
});

function CandidateHome() {
  const cfg = useDashboardConfig();
  const profile = useCandidateStore((s) => s.profile);
  const meetings = useCandidateStore((s) => s.meetings);
  const applications = useCandidateStore((s) => s.applications);
  const savedCompanies = useCandidateStore((s) => s.savedCompanies);
  const event = useActiveEvent();
  const daysUntil = useEventStore((s) => s.daysUntilFair());

  if (cfg.phase === "fair-day") return <FairDayHome />;
  if (cfg.phase === "post-fair") return <PostFairHome />;

  return (
    <PreFairHome
      firstName={profile.name.split(" ")[0]}
      daysUntil={daysUntil}
      eventTitle={event.title}
      meetingsCount={meetings.filter((m) => m.status === "confirmed").length}
      savedCount={savedCompanies.length}
      registeredSessions={profile.fairHistory.length}
      applicationsCount={applications.length}
    />
  );
}

// ---------------- PRE-FAIR ----------------
function PreFairHome({
  firstName,
  daysUntil,
  eventTitle,
  meetingsCount,
  savedCount,
  registeredSessions,
  applicationsCount,
}: {
  firstName: string;
  daysUntil: number;
  eventTitle: string;
  meetingsCount: number;
  savedCount: number;
  registeredSessions: number;
  applicationsCount: number;
}) {
  const { score, breakdown, isLocked, nextAction } = useProfileScore();
  const matches = useTopJobMatches(3);
  const meetings = useCandidateStore((s) => s.meetings).slice(0, 2);
  const recommendedSessions = MOCK_SESSIONS.slice(0, 2);
  const prepareItems = [
    { label: `Research ${savedCount}/3 saved companies`, done: savedCount >= 3 },
    { label: "Upload your CV", done: !!useCandidateStore.getState().profile.cvFileName },
    { label: `Book ${meetingsCount}/2 meetings`, done: meetingsCount >= 2 },
    { label: "Register for a session", done: registeredSessions > 0 },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-6 py-10">
      <header>
        <h1 className="font-display text-3xl font-semibold text-usam-text-primary">
          Hello, {firstName}
        </h1>
        <p className="mt-1 text-sm text-usam-text-muted">
          {eventTitle} ·{" "}
          {daysUntil > 0
            ? `Fair opens in ${daysUntil} day${daysUntil === 1 ? "" : "s"}`
            : "Fair is opening soon"}
        </p>
      </header>

      {/* Profile completion */}
      <section className="rounded-2xl border border-usam-border bg-white p-6 shadow-usam-sm">
        <div className="flex items-start gap-6">
          <MatchScoreRing score={score} size="lg" />
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-semibold">Profile Strength</h2>
                <p className="text-sm text-usam-text-muted">
                  {score}% complete — the more you share, the better your matches.
                </p>
              </div>
              <Link to="/candidate/profile">
                <UsamButton variant="ghost" rightIcon={ArrowRight}>
                  Edit profile
                </UsamButton>
              </Link>
            </div>

            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {breakdown.map((b) => (
                <li key={b.dimension} className="flex items-center gap-2 text-sm">
                  <CheckCircle2
                    size={14}
                    className={
                      b.status === "complete"
                        ? "text-usam-success"
                        : b.status === "partial"
                          ? "text-usam-gold"
                          : "text-usam-neutral"
                    }
                  />
                  <span className={b.status === "complete" ? "" : "text-usam-text-muted"}>
                    {b.label}
                  </span>
                </li>
              ))}
            </ul>

            {nextAction && (
              <div className="mt-4 rounded-xl bg-usam-light p-3 text-sm">
                <span className="font-semibold text-usam-primary">Next step:</span>{" "}
                {nextAction.action}
              </div>
            )}

            {isLocked && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-usam-gold/40 bg-usam-gold/10 p-3 text-sm text-usam-text-primary">
                <AlertTriangle size={16} className="mt-0.5 text-usam-gold" />
                Matches are locked until you reach 40% profile strength.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Stats row */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Saved Companies" value={String(savedCount)} icon={Star} />
        <StatCard label="Meetings Booked" value={String(meetingsCount)} icon={Calendar} />
        <StatCard label="Applications" value={String(applicationsCount)} icon={TrendingUp} />
        <StatCard label="AI Matches" value={isLocked ? "—" : String(matches.length)} icon={Sparkles} />
      </section>

      {/* Top matches */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Your Top Matches</h2>
          <Link
            to="/candidate/matches"
            className="text-sm font-semibold text-usam-primary hover:underline"
          >
            View all matches
          </Link>
        </div>
        {isLocked ? (
          <div className="mt-3 flex items-center gap-3 rounded-2xl border border-dashed border-usam-border bg-usam-light p-6 text-sm text-usam-text-muted">
            <Lock size={18} className="text-usam-primary" />
            Complete your profile to unlock personalised AI matches.
          </div>
        ) : (
          <div className="mt-3 grid gap-4 md:grid-cols-3">
            {matches.map(({ job, company, match }) => (
              <JobCard
                key={job.id}
                job={job}
                company={company}
                matchScore={match.score}
              />
            ))}
          </div>
        )}
      </section>

      {/* Upcoming meetings */}
      {meetings.length > 0 && (
        <section>
          <h2 className="font-display text-xl font-semibold">Upcoming Meetings</h2>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {meetings.map((m) => (
              <MeetingCard
                key={m.id}
                meeting={m}
                company={MOCK_COMPANIES.find((c) => c.id === m.companyId)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Recommended sessions */}
      <section>
        <h2 className="font-display text-xl font-semibold">Recommended Sessions</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          {recommendedSessions.map((s) => (
            <SessionCard key={s.id} session={s} />
          ))}
        </div>
      </section>

      {/* Prepare checklist */}
      <section className="rounded-2xl border border-usam-border bg-white p-6 shadow-usam-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">
            Complete Your Fair Preparation
          </h2>
          <Link to="/candidate/prepare">
            <UsamButton variant="ghost" rightIcon={ChevronRight}>
              Open Prepare Hub
            </UsamButton>
          </Link>
        </div>
        <ul className="mt-4 space-y-2">
          {prepareItems.map((p) => (
            <li
              key={p.label}
              className="flex items-center gap-3 rounded-xl border border-usam-border px-4 py-3 text-sm"
            >
              <CheckCircle2
                size={18}
                className={p.done ? "text-usam-success" : "text-usam-neutral"}
              />
              <span className={p.done ? "" : "text-usam-text-muted"}>{p.label}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

// ---------------- FAIR DAY ----------------
function FairDayHome() {
  const profile = useCandidateStore((s) => s.profile);
  const meetings = useCandidateStore((s) => s.meetings);
  const todaysMeetings = meetings
    .filter((m) => m.status === "confirmed" || m.status === "requested")
    .sort((a, b) => +new Date(a.slot) - +new Date(b.slot));
  const openCompanies = MOCK_COMPANIES.slice(0, 3);
  const liveSession = MOCK_SESSIONS.find((s) => s.status === "live");

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-6 py-10">
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between rounded-2xl bg-usam-primary p-6 text-white shadow-usam-lg"
      >
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest">
            <span className="h-2 w-2 rounded-full bg-usam-error live-pulse" />
            Live now
          </div>
          <h1 className="mt-1 font-display text-2xl font-semibold">
            Implement Fair is now LIVE
          </h1>
        </div>
        <Link to="/candidate/discover/companies">
          <UsamButton variant="gold" rightIcon={ChevronRight}>
            Open the Fair
          </UsamButton>
        </Link>
      </motion.div>

      <section>
        <h2 className="font-display text-xl font-semibold">Today's Schedule</h2>
        <ol className="mt-3 space-y-2">
          {todaysMeetings.length === 0 && (
            <li className="rounded-xl border border-dashed border-usam-border p-4 text-sm text-usam-text-muted">
              No meetings today — drop into a booth to start chatting.
            </li>
          )}
          {todaysMeetings.map((m) => {
            const co = MOCK_COMPANIES.find((c) => c.id === m.companyId);
            return (
              <li
                key={m.id}
                className="flex items-center justify-between rounded-xl border border-usam-border bg-white px-4 py-3 text-sm"
              >
                <div>
                  <div className="font-semibold">{co?.name}</div>
                  <div className="text-usam-text-muted">
                    {new Date(m.slot).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ·{" "}
                    {m.durationMinutes} min
                  </div>
                </div>
                <UsamBadge variant="accent">{m.status}</UsamBadge>
              </li>
            );
          })}
        </ol>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold">Open Right Now</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          {openCompanies.map((c) => (
            <Link
              key={c.id}
              to="/candidate/discover/companies/$id"
              params={{ id: c.id }}
              className="rounded-2xl border border-usam-border bg-white p-4 shadow-usam-sm transition hover:shadow-usam-lg"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">{c.name}</span>
                <UsamBadge variant="live">OPEN</UsamBadge>
              </div>
              <div className="mt-1 text-xs text-usam-text-muted">{c.industry}</div>
            </Link>
          ))}
        </div>
      </section>

      {liveSession && (
        <section>
          <h2 className="font-display text-xl font-semibold">Currently Live</h2>
          <div className="mt-3 max-w-xl">
            <SessionCard session={liveSession} />
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-usam-border bg-gradient-to-br from-usam-primary to-usam-primary-glow p-6 text-white">
        <div className="text-xs font-semibold uppercase tracking-widest opacity-80">
          Today's Points
        </div>
        <div className="mt-1 font-display text-3xl font-semibold">
          {profile.usamPoints.toLocaleString()} pts
        </div>
        <div className="mt-1 text-sm opacity-90">
          {profile.badges.length} badge{profile.badges.length === 1 ? "" : "s"} earned this fair.
        </div>
      </section>
    </div>
  );
}

// ---------------- POST-FAIR ----------------
function PostFairHome() {
  const event = useActiveEvent();
  const profile = useCandidateStore((s) => s.profile);
  const apps = useCandidateStore((s) => s.applications);
  const interviewInvites = apps.filter((a) => a.status === "interview");
  const connections = useCandidateStore((s) => s.connections);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-6 py-10">
      <header>
        <h1 className="font-display text-3xl font-semibold">Fair Recap</h1>
        <p className="mt-1 text-sm text-usam-text-muted">{event.title} has wrapped — here's how you did.</p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Booths Visited" value={String(useCandidateStore.getState().boothVisits.length)} icon={Users} />
        <StatCard label="Meetings" value={String(useCandidateStore.getState().meetings.length)} icon={Calendar} />
        <StatCard label="Applications" value={String(apps.length)} icon={TrendingUp} />
        <StatCard label="Connections" value={String(connections.length)} icon={Sparkles} />
      </section>

      {interviewInvites.length > 0 && (
        <section className="rounded-2xl border border-usam-error/40 bg-usam-error/5 p-5">
          <div className="flex items-center gap-2 text-usam-error">
            <Radio size={16} />
            <span className="text-xs font-semibold uppercase tracking-widest">Needs Your Attention</span>
          </div>
          <h2 className="mt-1 font-display text-lg font-semibold">
            {interviewInvites.length} interview invite{interviewInvites.length === 1 ? "" : "s"} awaiting response
          </h2>
          <Link
            to="/candidate/applications"
            className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-usam-primary"
          >
            Open my pipeline <ChevronRight size={14} />
          </Link>
        </section>
      )}

      <Link
        to="/candidate/post-fair"
        className="block rounded-2xl border border-usam-border bg-white p-6 text-sm transition hover:shadow-usam-lg"
      >
        <div className="font-semibold">Open full post-fair summary</div>
        <p className="mt-1 text-usam-text-muted">
          See your timeline, growth recommendations and the next USAM event.
        </p>
      </Link>

      <div className="text-xs text-usam-text-muted">
        Signed in as {profile.name}.
      </div>
    </div>
  );
}
