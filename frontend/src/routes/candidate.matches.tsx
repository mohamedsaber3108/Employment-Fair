import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, ChevronRight, ChevronUp, Lock, RefreshCw, Sparkles } from "lucide-react";
import { MOCK_COMPANIES, MOCK_JOBS } from "@/data/companies";
import { useTopJobMatches, useTopCompanyMatches } from "@/hooks/useAIMatch";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useUIStore } from "@/stores/useUIStore";
import { MatchScoreRing } from "@/components/usam/MatchScoreRing";
import { MatchBreakdownPanel } from "@/components/usam/MatchBreakdownPanel";
import { UsamButton } from "@/components/usam/UsamButton";
import { cn } from "@/lib/utils";
import { fmtRelative } from "@/utils/formatters";

export const Route = createFileRoute("/candidate/matches")({
  head: () => ({ meta: [{ title: "My Matches — USAM" }] }),
  component: MatchesPage,
});

type Tab = "positions" | "companies";

function MatchesPage() {
  const [tab, setTab] = useState<Tab>("positions");
  const [minScore, setMinScore] = useState(50);
  const profileScore = useCandidateStore((s) => s.profile.profileScore);
  const refreshMatches = useCandidateStore((s) => s.refreshMatches);
  const isComputing = useCandidateStore((s) => s.isComputingMatches);
  const lastRefresh = useCandidateStore((s) => s.lastMatchRefresh);

  const locked = profileScore < 40;

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">My Matches</h1>
          <p className="mt-1 text-sm text-usam-text-muted">
            AI-ranked recommendations based on your profile.
            {lastRefresh && !isComputing && (
              <span className="ml-2 text-xs">· Updated {fmtRelative(lastRefresh)}</span>
            )}
          </p>
        </div>
        {!locked && (
          <UsamButton
            variant="secondary"
            leftIcon={RefreshCw}
            onClick={() => refreshMatches()}
            disabled={isComputing}
          >
            {isComputing ? "Recomputing..." : "Refresh my matches"}
          </UsamButton>
        )}
      </header>

      {locked ? (
        <LockedState score={profileScore} />
      ) : (
        <>
          <nav className="mt-6 flex gap-1 border-b border-usam-border">
            {[
              { id: "positions" as Tab, label: "Positions For You" },
              { id: "companies" as Tab, label: "Companies Matching Your Profile" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "border-b-2 px-4 py-3 text-sm font-medium transition",
                  tab === t.id
                    ? "border-usam-primary text-usam-primary"
                    : "border-transparent text-usam-text-muted hover:text-foreground",
                )}
              >
                {t.label}
              </button>
            ))}
          </nav>

          {tab === "positions" && (
            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-sm text-usam-text-muted">Minimum match:</span>
                {[50, 70, 85].map((p) => (
                  <button
                    key={p}
                    onClick={() => setMinScore(p)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium",
                      minScore === p
                        ? "border-usam-primary bg-usam-primary text-white"
                        : "border-usam-border text-usam-text-muted",
                    )}
                  >
                    {p}%+
                  </button>
                ))}
              </div>
              {isComputing ? <MatchSkeleton /> : <PositionsList minScore={minScore} />}
            </div>
          )}

          {tab === "companies" && (
            <div className="mt-6">
              {isComputing ? <MatchSkeleton /> : <CompaniesList />}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function LockedState({ score }: { score: number }) {
  return (
    <div className="mt-8 rounded-2xl border border-dashed border-usam-border bg-card p-10 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-usam-accent-soft">
        <Lock className="h-6 w-6 text-usam-primary" />
      </div>
      <h2 className="mt-4 font-display text-xl font-semibold">AI matches unlock at 40%</h2>
      <p className="mt-2 text-sm text-usam-text-muted">
        Your profile is {score}% complete. Add a few more details so our matching engine has
        enough signal to find the right roles for you.
      </p>
      <Link to="/candidate/profile" className="mt-5 inline-block">
        <UsamButton variant="primary" rightIcon={ChevronRight}>Complete your profile</UsamButton>
      </Link>
    </div>
  );
}

function MatchSkeleton() {
  return (
    <ul className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <li
          key={i}
          className="flex items-start gap-4 rounded-2xl border border-usam-border bg-card p-5"
        >
          <div className="h-[72px] w-[72px] animate-pulse rounded-full bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
            <div className="h-2 w-full animate-pulse rounded bg-muted" />
          </div>
        </li>
      ))}
    </ul>
  );
}

function PositionsList({ minScore }: { minScore: number }) {
  const matches = useTopJobMatches(50).filter((m) => m.match.score >= minScore);
  const [openId, setOpenId] = useState<string | null>(null);

  if (matches.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-usam-border p-10 text-center text-sm text-usam-text-muted">
        No matches above {minScore}%. Try lowering the threshold or refreshing.
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {matches.map(({ job, company, match }) => (
        <li
          key={job.id}
          className="rounded-2xl border border-usam-border bg-card p-5 shadow-usam-sm"
        >
          <div className="flex items-start gap-4">
            <MatchScoreRing score={match.score} size="md" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-display text-base font-semibold">{job.title}</div>
                  <div className="text-sm text-usam-text-muted">
                    {company.name} · {job.location}
                  </div>
                </div>
                <button
                  onClick={() => setOpenId(openId === job.id ? null : job.id)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-usam-primary hover:underline"
                >
                  Why this match?{" "}
                  {openId === job.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
              </div>

              {openId === job.id && (
                <MatchBreakdownPanel breakdown={match} jobTitle={job.title} />
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function CompaniesList() {
  const matches = useTopCompanyMatches(MOCK_COMPANIES.length);
  const profile = useCandidateStore((s) => s.profile);
  const expressInterest = useCandidateStore((s) => s.expressInterest);
  const apps = useCandidateStore((s) => s.applications);
  const addToast = useUIStore((s) => s.addToast);

  const interestedCompanies = new Set(apps.map((a) => a.companyId));

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {matches.map(({ company, match }) => {
        const jobs = MOCK_JOBS.filter((j) => j.companyId === company.id);
        const overlap = jobs.reduce((acc, j) => {
          const m = j.requiredSkills.filter((s) =>
            profile.skills.map((cs) => cs.toLowerCase()).includes(s.toLowerCase()),
          ).length;
          return acc + m;
        }, 0);
        const interestSent = interestedCompanies.has(company.id);
        const firstJob = jobs[0];

        return (
          <li
            key={company.id}
            className="flex items-start gap-4 rounded-2xl border border-usam-border bg-card p-5 shadow-usam-sm"
          >
            <MatchScoreRing score={match.score} size="sm" />
            <div className="flex-1 min-w-0">
              <div className="font-display text-base font-semibold">{company.name}</div>
              <div className="text-xs text-usam-text-muted">{company.industry}</div>
              <p className="mt-2 text-xs text-usam-primary">
                This company is looking for profiles like yours.
              </p>
              <p className="mt-1 text-sm">
                <span className="font-semibold text-usam-primary">{overlap}</span> of your skills
                match their {jobs.length} open positions.
              </p>
              <div className="mt-3">
                {interestSent ? (
                  <UsamButton variant="ghost" disabled leftIcon={Sparkles}>
                    Interest Sent
                  </UsamButton>
                ) : (
                  <UsamButton
                    variant="secondary"
                    rightIcon={ChevronRight}
                    onClick={() => {
                      if (!firstJob) return;
                      expressInterest(company.id, firstJob.id);
                      addToast({
                        title: "Interest sent",
                        body: `${company.name} now sees you as a hot lead.`,
                        variant: "success",
                      });
                    }}
                  >
                    Express Interest
                  </UsamButton>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
