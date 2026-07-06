import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { MOCK_COMPANIES, MOCK_JOBS } from "@/data/companies";
import { JobCard } from "@/components/common/JobCard";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useTopJobMatches } from "@/hooks/useAIMatch";
import { ApplyModal } from "@/components/candidate/ApplyModal";
import { UsamDrawer } from "@/components/usam/UsamDrawer";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { Chip } from "@/components/usam/Chip";
import type { Job, JobType } from "@/types";

export const Route = createFileRoute("/candidate/discover/positions")({
  head: () => ({ meta: [{ title: "Open Positions — USAM" }] }),
  component: PositionsPage,
});

const TYPES: JobType[] = ["full-time", "internship", "part-time", "contract"];

function PositionsPage() {
  const profile = useCandidateStore((s) => s.profile);
  const savedJobs = useCandidateStore((s) => s.savedJobs);
  const toggleSave = useCandidateStore((s) => s.toggleSaveJob);
  const matches = useTopJobMatches(MOCK_JOBS.length);

  const [query, setQuery] = useState("");
  const [type, setType] = useState<JobType | "">("");
  const [onlySaved, setOnlySaved] = useState(false);
  const [sort, setSort] = useState<"match" | "date">("match");
  const [openJob, setOpenJob] = useState<Job | null>(null);
  const [applyJob, setApplyJob] = useState<Job | null>(null);

  const list = useMemo(() => {
    const matchMap = new Map(matches.map((m) => [m.job.id, m.match.score]));
    let items = MOCK_JOBS.filter((j) => {
      if (query && !j.title.toLowerCase().includes(query.toLowerCase())) return false;
      if (type && j.type !== type) return false;
      if (onlySaved && !savedJobs.includes(j.id)) return false;
      return true;
    });
    if (sort === "match") items.sort((a, b) => (matchMap.get(b.id) ?? 0) - (matchMap.get(a.id) ?? 0));
    else items.sort((a, b) => +new Date(b.postedAt) - +new Date(a.postedAt));
    return items;
  }, [query, type, onlySaved, sort, matches, savedJobs]);

  const companyOf = (id: string) => MOCK_COMPANIES.find((c) => c.id === id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-usam-text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search positions"
            className="w-full rounded-full border border-usam-border bg-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-usam-primary"
          />
        </div>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as JobType | "")}
          className="rounded-full border border-usam-border bg-white px-3 py-2 text-sm"
        >
          <option value="">All types</option>
          {TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <label className="inline-flex items-center gap-2 rounded-full border border-usam-border bg-white px-3 py-2 text-sm">
          <input type="checkbox" checked={onlySaved} onChange={(e) => setOnlySaved(e.target.checked)} />
          Saved
        </label>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as "match" | "date")}
          className="rounded-full border border-usam-border bg-white px-3 py-2 text-sm"
        >
          <option value="match">Best Match</option>
          <option value="date">Posted Date</option>
        </select>
      </div>

      <div className="text-xs text-usam-text-muted">{list.length} positions</div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.map((job) => {
          const co = companyOf(job.companyId);
          const score = matches.find((m) => m.job.id === job.id)?.match.score ?? 0;
          return (
            <div key={job.id} onClick={() => setOpenJob(job)} role="button">
              <JobCard
                job={job}
                company={co}
                matchScore={score}
                saved={savedJobs.includes(job.id)}
                onToggleSave={() => toggleSave(job.id)}
                onApply={() => setApplyJob(job)}
              />
            </div>
          );
        })}
      </div>

      {/* Job detail drawer */}
      {openJob && (
        <UsamDrawer open onClose={() => setOpenJob(null)} title={openJob.title}>
          <JobDetail
            job={openJob}
            companyName={companyOf(openJob.companyId)?.name ?? ""}
            candidateSkills={profile.skills}
            onApply={() => {
              setApplyJob(openJob);
              setOpenJob(null);
            }}
          />
        </UsamDrawer>
      )}

      {applyJob && (
        <ApplyModal
          job={applyJob}
          companyName={companyOf(applyJob.companyId)?.name ?? ""}
          onClose={() => setApplyJob(null)}
        />
      )}
    </div>
  );
}

function JobDetail({
  job,
  companyName,
  candidateSkills,
  onApply,
}: {
  job: Job;
  companyName: string;
  candidateSkills: string[];
  onApply: () => void;
}) {
  const matched = job.requiredSkills.filter((s) =>
    candidateSkills.map((c) => c.toLowerCase()).includes(s.toLowerCase()),
  );
  const missing = job.requiredSkills.filter((s) => !matched.includes(s));

  return (
    <div className="space-y-5">
      <div>
        <div className="text-sm text-usam-text-muted">{companyName} · {job.location}</div>
        <div className="mt-2 flex flex-wrap gap-2">
          <UsamBadge variant="accent">{job.type}</UsamBadge>
          <UsamBadge variant="outline">{job.experienceLevel}</UsamBadge>
          <UsamBadge variant="outline">{job.workStyle}</UsamBadge>
        </div>
      </div>
      <section>
        <h3 className="font-display text-base font-semibold">About the role</h3>
        <p className="mt-2 text-sm leading-relaxed text-usam-text-muted">{job.description}</p>
      </section>
      <section>
        <h3 className="font-display text-base font-semibold">Skills</h3>
        <ul className="mt-2 space-y-1 text-sm">
          {matched.map((s) => (
            <li key={s} className="flex items-center gap-2 text-usam-success">
              ✓ {s}
            </li>
          ))}
          {missing.map((s) => (
            <li key={s} className="flex items-center gap-2 text-usam-text-muted">
              ○ {s}
            </li>
          ))}
        </ul>
      </section>
      <UsamButton onClick={onApply} className="w-full">Apply</UsamButton>
    </div>
  );
}
