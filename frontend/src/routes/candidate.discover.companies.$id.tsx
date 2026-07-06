import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Bookmark, BookmarkCheck, Calendar, MapPin, Users } from "lucide-react";
import { MOCK_COMPANIES, MOCK_JOBS, MOCK_BOOTHS } from "@/data/companies";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useUIStore } from "@/stores/useUIStore";
import { useJobMatch } from "@/hooks/useAIMatch";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { JobCard } from "@/components/common/JobCard";
import { ApplyModal } from "@/components/candidate/ApplyModal";
import { cn } from "@/lib/utils";
import type { Job } from "@/types";

export const Route = createFileRoute("/candidate/discover/companies/$id")({
  head: () => ({ meta: [{ title: "Company — USAM" }] }),
  loader: ({ params }) => {
    const company = MOCK_COMPANIES.find((c) => c.id === params.id);
    if (!company) throw notFound();
    return { companyId: params.id };
  },
  component: CompanyDetail,
  notFoundComponent: () => (
    <div className="p-10 text-center text-usam-text-muted">Company not found.</div>
  ),
});

const TABS = ["About", "Positions at this Fair", "Life"] as const;
type Tab = (typeof TABS)[number];

function CompanyDetail() {
  const { companyId } = Route.useLoaderData();
  const company = MOCK_COMPANIES.find((c) => c.id === companyId)!;
  const booth = MOCK_BOOTHS.find((b) => b.companyId === companyId);
  const jobs = MOCK_JOBS.filter((j) => j.companyId === companyId);

  const savedCompanies = useCandidateStore((s) => s.savedCompanies);
  const toggleSave = useCandidateStore((s) => s.toggleSaveCompany);
  const addToast = useUIStore((s) => s.addToast);
  const saved = savedCompanies.includes(companyId);

  const [tab, setTab] = useState<Tab>("About");
  const [applyJob, setApplyJob] = useState<Job | null>(null);

  const boothOpen = booth?.status === "live" || booth?.status === "ready";

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-usam-border bg-white">
        <div className="h-32 bg-gradient-to-r from-usam-primary to-usam-primary-glow" />
        <div className="-mt-10 px-6 pb-6">
          <div className="flex items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <UsamAvatar name={company.name} size="lg" className="ring-4 ring-white" />
              <div>
                <h1 className="font-display text-2xl font-semibold">{company.name}</h1>
                <div className="mt-1 flex items-center gap-2 text-sm text-usam-text-muted">
                  <span>{company.industry}</span>
                  <span>·</span>
                  <span>{company.hq}</span>
                  {company.tier !== "basic" && (
                    <UsamBadge variant={company.tier === "platinum" ? "platinum" : "gold"}>
                      {company.tier === "platinum" ? "Platinum Sponsor" : "Sponsor"}
                    </UsamBadge>
                  )}
                  <UsamBadge variant={boothOpen ? "live" : "neutral"}>
                    {boothOpen ? "BOOTH OPEN" : "BOOTH CLOSED"}
                  </UsamBadge>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <UsamButton
                variant="secondary"
                leftIcon={saved ? BookmarkCheck : Bookmark}
                onClick={() => toggleSave(companyId)}
              >
                {saved ? "Saved" : "Save"}
              </UsamButton>
              <UsamButton
                leftIcon={Calendar}
                onClick={() =>
                  addToast({ title: "Meeting picker", body: "Choose a slot in My Meetings.", variant: "info" })
                }
              >
                Book a Meeting
              </UsamButton>
            </div>
          </div>

          <nav className="mt-6 flex gap-1 border-b border-usam-border">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  "border-b-2 px-4 py-2.5 text-sm font-medium",
                  tab === t
                    ? "border-usam-primary text-usam-primary"
                    : "border-transparent text-usam-text-muted",
                )}
              >
                {t === "Life" ? `Life at ${company.name}` : t}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {tab === "About" && (
        <section className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 rounded-2xl border border-usam-border bg-white p-6">
            <h2 className="font-display text-lg font-semibold">About</h2>
            <p className="mt-2 text-sm leading-relaxed text-usam-text-muted">{company.description}</p>
          </div>
          <div className="space-y-3">
            <Fact label="Founded" value={String(company.founded)} />
            <Fact label="Size" value={company.size} />
            <Fact label="HQ" value={company.hq} />
            <Fact
              label="USAM Alumni"
              value={`${company.culture.usamAlumniCount} hires`}
            />
          </div>
          <div className="md:col-span-3 rounded-2xl border border-usam-border bg-white p-6">
            <h3 className="font-display text-base font-semibold">Recruiters attending</h3>
            <p className="mt-1 text-xs text-usam-text-muted">
              {company.culture.usamAlumniCount > 1
                ? `${company.culture.usamAlumniCount} USAM participants joined ${company.name}.`
                : `${company.name} is hiring at USAM this edition.`}
            </p>
          </div>
        </section>
      )}

      {tab === "Positions at this Fair" && (
        <section>
          <p className="mb-3 text-sm text-usam-text-muted">
            Roles {company.name} is actively hiring for at Implement Fair.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {jobs.map((j) => (
              <PositionCard key={j.id} job={j} company={company} onApply={() => setApplyJob(j)} />
            ))}
            {jobs.length === 0 && (
              <div className="rounded-2xl border border-dashed border-usam-border p-10 text-center text-sm text-usam-text-muted">
                No open positions at this fair.
              </div>
            )}
          </div>
        </section>
      )}

      {tab === "Life" && (
        <section className="rounded-2xl border border-usam-border bg-white p-6">
          <div className="flex flex-wrap gap-2">
            <UsamBadge variant="accent">{company.culture.workStyle}</UsamBadge>
            {company.culture.values.slice(0, 4).map((v) => (
              <UsamBadge key={v} variant="outline">{v}</UsamBadge>
            ))}
          </div>
          <h3 className="mt-5 font-display text-base font-semibold">Benefits</h3>
          <ul className="mt-2 grid gap-1 text-sm text-usam-text-muted sm:grid-cols-2">
            {company.culture.benefits.map((b) => <li key={b}>· {b}</li>)}
          </ul>
          <h3 className="mt-6 font-display text-base font-semibold">From the team</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {company.culture.testimonials.map((t) => (
              <blockquote
                key={t.name}
                className="rounded-xl border border-usam-border bg-usam-light p-4 text-sm"
              >
                <p className="italic">"{t.quote}"</p>
                <footer className="mt-2 text-xs font-semibold text-usam-text-muted">
                  — {t.name}, {t.role}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {applyJob && (
        <ApplyModal
          job={applyJob}
          companyName={company.name}
          onClose={() => setApplyJob(null)}
        />
      )}

      <Link to="/candidate/discover/companies" className="inline-flex text-sm text-usam-primary">
        ← Back to companies
      </Link>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-usam-border bg-white p-4">
      <div className="text-xs uppercase tracking-wider text-usam-text-muted">{label}</div>
      <div className="mt-1 font-display text-base font-semibold">{value}</div>
    </div>
  );
}

function PositionCard({
  job,
  company,
  onApply,
}: {
  job: Job;
  company: { id: string; name: string; industry: string; logoUrl: string };
  onApply: () => void;
}) {
  const match = useJobMatch(job);
  return <JobCard job={job} company={company} matchScore={match.score} onApply={onApply} />;
}
