import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Award,
  Bookmark,
  Briefcase,
  Calendar,
  FileText,
  MessageSquare,
  Clock,
  Send,
  Download,
} from "lucide-react";
import { MOCK_BOOTHS, MOCK_COMPANIES, MOCK_JOBS, MOCK_RECRUITERS } from "@/data/companies";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { UsamButton } from "@/components/usam/UsamButton";
import { MatchScoreRing } from "@/components/usam/MatchScoreRing";
import { JobCard } from "@/components/common/JobCard";
import { CVDropModal } from "@/components/usam/CVDropModal";
import { MeetingBookingPanel } from "@/components/usam/MeetingBookingPanel";
import { useJobMatch } from "@/hooks/useAIMatch";
import { useUIStore } from "@/stores/useUIStore";

export const Route = createFileRoute("/fair/$eventId/expo/$boothId")({
  head: () => ({ meta: [{ title: "Booth — USAM" }] }),
  component: BoothDetail,
});

type Tab = "overview" | "positions" | "life" | "chat" | "resources";

function BoothDetail() {
  const { eventId, boothId } = useParams({ from: "/fair/$eventId/expo/$boothId" });
  const booth = MOCK_BOOTHS.find((b) => b.id === boothId);
  const company = booth ? MOCK_COMPANIES.find((c) => c.id === booth.companyId) : null;
  const jobs = useMemo(() => (company ? MOCK_JOBS.filter((j) => j.companyId === company.id) : []), [company]);
  const recruiters = useMemo(() => (company ? MOCK_RECRUITERS.filter((r) => r.companyId === company.id) : []), [company]);

  const savedCompanies = useCandidateStore((s) => s.savedCompanies);
  const toggleSave = useCandidateStore((s) => s.toggleSaveCompany);

  const [tab, setTab] = useState<Tab>("overview");
  const [cvOpen, setCvOpen] = useState(false);
  const [meetingOpen, setMeetingOpen] = useState(false);

  if (!booth || !company) {
    return (
      <div className="mx-auto max-w-2xl p-10 text-center">
        <h1 className="font-display text-2xl font-semibold">Booth not found</h1>
        <Link to="/fair/$eventId/expo" params={{ eventId }} className="mt-3 inline-block text-usam-primary hover:underline">
          Back to exhibition hall
        </Link>
      </div>
    );
  }

  const saved = savedCompanies.includes(company.id);
  const firstJob = jobs[0];

  return (
    <div>
      {/* Hero */}
      <div className="relative">
        <div className="h-48 w-full bg-gradient-to-br from-usam-primary via-usam-primary-glow to-usam-primary/80 md:h-64" />
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="-mt-16 flex flex-wrap items-end gap-4">
            <div className="flex h-28 w-28 items-center justify-center rounded-3xl border-4 border-background bg-card text-5xl shadow-usam-md">
              {company.logoUrl}
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-semibold md:text-3xl">{company.name}</h1>
                {company.tier === "platinum" && <UsamBadge variant="gold">Platinum sponsor</UsamBadge>}
                {company.tier === "featured" && <UsamBadge variant="accent">Featured</UsamBadge>}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{company.industry} · {company.hq}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-usam-success/10 px-3 py-1 text-usam-success">
                  <span className="h-2 w-2 rounded-full bg-usam-success live-pulse" />
                  {booth.status === "live" ? "Open" : "Closed"}
                </span>
                <span className="text-muted-foreground">
                  {booth.stats.activeNow ?? 0} people in this booth now
                </span>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <nav className="mt-6 flex gap-1 overflow-x-auto border-b border-border">
            {([
              ["overview", "Overview"],
              ["positions", "Positions"],
              ["life", `Life at ${company.name.split(" ")[0]}`],
              ["chat", "Chat"],
              ["resources", "Resources"],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition ${
                  tab === id
                    ? "border-usam-primary text-usam-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] px-6 py-8 pb-32">
        {tab === "overview" && (
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="space-y-6">
              <section>
                <h2 className="font-display text-lg font-semibold">About</h2>
                <p className="mt-2 text-sm leading-relaxed text-foreground/80">{company.description}</p>
              </section>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Fact label="Founded" value={String(company.founded)} />
                <Fact label="Team size" value={company.size} />
                <Fact label="HQ" value={company.hq} />
                <Fact label="Industry" value={company.industry} />
              </div>
              <div className="rounded-2xl border border-usam-primary/30 bg-usam-accent-soft/40 p-4 text-sm">
                <Award size={16} className="mr-2 inline text-usam-primary" />
                <strong>{company.culture.usamAlumniCount} USAM participants</strong> have joined {company.name} in the last 2 years.
              </div>
            </div>
            <aside className="space-y-3">
              <h3 className="font-display text-base font-semibold">At this booth</h3>
              {recruiters.map((r) => (
                <div key={r.id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                  <UsamAvatar name={r.name} src={r.avatarUrl} showOnline onlineStatus={r.isOnline ? "online" : "offline"} />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{r.name}</p>
                    <p className="text-xs text-muted-foreground">{r.title}</p>
                  </div>
                </div>
              ))}
            </aside>
          </div>
        )}

        {tab === "positions" && (
          <div>
            <h2 className="font-display text-lg font-semibold">
              Roles {company.name} is hiring for at this fair
            </h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {jobs.map((j) => (
                <JobRow key={j.id} jobId={j.id} />
              ))}
            </div>
          </div>
        )}

        {tab === "life" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Work style</p>
                <UsamBadge variant="accent" className="mt-2 capitalize">{company.culture.workStyle}</UsamBadge>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Values</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {company.culture.values.map((v) => <UsamBadge key={v} variant="neutral">{v}</UsamBadge>)}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Team facts</p>
                <p className="mt-2 text-sm">
                  <strong>{company.culture.teamSize.toLocaleString()}</strong> employees ·{" "}
                  <strong>{company.culture.nationalities}</strong> nationalities ·{" "}
                  {company.culture.locations.join(", ")}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Benefits</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {company.culture.benefits.map((b) => (
                    <li key={b} className="flex gap-2"><span className="text-usam-success">✓</span> {b}</li>
                  ))}
                </ul>
              </div>
            </section>
            <section>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Voices from the team</p>
              <div className="mt-2 space-y-3">
                {company.culture.testimonials.map((t, i) => (
                  <blockquote key={i} className="rounded-xl border border-border bg-card p-4 text-sm">
                    <p className="italic">"{t.quote}"</p>
                    <footer className="mt-2 text-xs text-muted-foreground">— {t.name}, {t.role}</footer>
                  </blockquote>
                ))}
              </div>
              <p className="mt-4 text-sm">
                <Award size={14} className="mr-1 inline text-usam-primary" />
                <strong>{company.culture.usamAlumniCount} USAM participants</strong> joined us in the last 2 years.
              </p>
            </section>
          </div>
        )}

        {tab === "chat" && <ChatTab companyName={company.name} recruiterAvailable={recruiters.some((r) => r.isOnline)} />}

        {tab === "resources" && (
          <div className="grid gap-3 md:grid-cols-3">
            {["Company brochure 2026", "Engineering culture deck", "Internship program guide"].map((doc) => (
              <ResourceCard key={doc} label={doc} />
            ))}
          </div>
        )}
      </div>

      {/* Sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 px-4 py-3">
          <button
            onClick={() => toggleSave(company.id)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm ${
              saved ? "border-usam-gold bg-usam-gold/10 text-usam-gold" : "border-border"
            }`}
          >
            <Bookmark size={14} fill={saved ? "currentColor" : "none"} />
            {saved ? "Saved" : "Save company"}
          </button>
          <div className="flex flex-wrap gap-2">
            <UsamButton
              size="sm"
              variant="secondary"
              leftIcon={FileText}
              onClick={() => setCvOpen(true)}
              disabled={!firstJob}
            >
              Submit CV
            </UsamButton>
            <UsamButton size="sm" variant="secondary" leftIcon={Calendar} onClick={() => setMeetingOpen(true)}>
              Book meeting
            </UsamButton>
            <UsamButton size="sm" variant="primary" leftIcon={MessageSquare} onClick={() => setTab("chat")}>
              Chat
            </UsamButton>
          </div>
        </div>
      </div>

      {firstJob && (
        <CVDropModal
          open={cvOpen}
          onClose={() => setCvOpen(false)}
          companyId={company.id}
          companyName={company.name}
          jobId={firstJob.id}
          jobTitle={firstJob.title}
        />
      )}
      <MeetingBookingPanel
        open={meetingOpen}
        onClose={() => setMeetingOpen(false)}
        companyId={company.id}
        companyName={company.name}
      />
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  );
}

function JobRow({ jobId }: { jobId: string }) {
  const job = MOCK_JOBS.find((j) => j.id === jobId);
  const company = job && MOCK_COMPANIES.find((c) => c.id === job.companyId);
  const match = useJobMatch(job!);
  if (!job || !company) return null;
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
      <MatchScoreRing score={match.score} size="sm" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{job.title}</p>
        <p className="text-xs text-muted-foreground">{job.type} · {job.experienceLevel} · {job.location}</p>
      </div>
      <UsamButton size="sm" variant="primary" leftIcon={Briefcase}>Apply now</UsamButton>
      {/* Keep JobCard import used somewhere */}
      <span className="hidden"><JobCard job={job} company={company} matchScore={match.score} /></span>
    </div>
  );
}

function ChatTab({ companyName, recruiterAvailable }: { companyName: string; recruiterAvailable: boolean }) {
  const [text, setText] = useState("");
  const addToast = useUIStore((s) => s.addToast);

  if (!recruiterAvailable) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-6 text-center">
        <Clock size={28} className="mx-auto text-muted-foreground" />
        <h3 className="mt-3 font-display text-base font-semibold">Recruiters are offline right now</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Leave a message — they'll reply via USAM messages.
        </p>
        <textarea rows={3} placeholder="Type your message..." className="mt-3 w-full rounded-lg border border-border bg-background p-3 text-sm" />
        <UsamButton variant="primary" className="mt-3 w-full" onClick={() => addToast({ title: "Message sent", body: `${companyName}'s team will reply shortly.`, variant: "success" })}>
          Send message
        </UsamButton>
      </div>
    );
  }

  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_260px]">
      <div className="flex h-[460px] flex-col rounded-2xl border border-border bg-card">
        <header className="border-b border-border px-4 py-3 text-sm">
          <p className="font-medium">{companyName} · Live chat</p>
          <p className="text-xs text-muted-foreground">A recruiter is reviewing your profile</p>
        </header>
        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          <Bubble side="them">Welcome to {companyName}! What role interests you most?</Bubble>
        </div>
        <form
          className="border-t border-border p-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            addToast({ title: "Message sent", variant: "success" });
            setText("");
          }}
        >
          <div className="flex gap-2">
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <UsamButton type="submit" leftIcon={Send} variant="primary">Send</UsamButton>
          </div>
        </form>
      </div>
      <aside className="rounded-2xl border border-border bg-card p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Queue</p>
        <p className="mt-1 inline-flex items-center gap-1 text-xs text-foreground"><Clock size={12} /> 2 people are waiting</p>
        <p className="mt-1 text-xs text-muted-foreground">~8 minutes based on typical chat length</p>
        <UsamButton variant="secondary" size="sm" leftIcon={FileText} className="mt-3 w-full">
          Send my CV instead
        </UsamButton>
      </aside>
    </div>
  );
}

function Bubble({ side, children }: { side: "me" | "them"; children: React.ReactNode }) {
  return (
    <div className={side === "me" ? "flex justify-end" : "flex justify-start"}>
      <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${side === "me" ? "bg-usam-primary text-white" : "bg-muted"}`}>
        {children}
      </div>
    </div>
  );
}

function ResourceCard({ label }: { label: string }) {
  const addToast = useUIStore((s) => s.addToast);
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
      <FileText size={20} className="text-usam-primary" />
      <p className="text-sm font-medium">{label}</p>
      <UsamButton size="sm" variant="ghost" leftIcon={Download} onClick={() => addToast({ title: "Downloading...", body: label, variant: "info" })}>
        Download
      </UsamButton>
    </div>
  );
}
