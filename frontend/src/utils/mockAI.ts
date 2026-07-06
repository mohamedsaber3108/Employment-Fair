/**
 * Bidirectional matching wrappers + recommendation + lead scoring helpers.
 * Pure functions, no I/O.
 */
import {
  matchCandidateToJob as _matchJob,
  matchCandidateToCompany as _matchCompany,
} from "@/lib/matching-algorithm";
import { MOCK_JOBS, MOCK_COMPANIES } from "@/data/companies";
import type {
  CandidateProfile,
  Company,
  Job,
  MatchBreakdown,
  Session,
} from "@/types";

function companyOf(job: Job): Company {
  return MOCK_COMPANIES.find((c) => c.id === job.companyId) ?? MOCK_COMPANIES[0];
}
function lc(s: string) {
  return s.trim().toLowerCase();
}

export function matchCandidateToJob(
  candidate: CandidateProfile,
  job: Job,
): MatchBreakdown {
  return _matchJob(candidate, job, companyOf(job));
}

export function matchCandidateToCompany(
  candidate: CandidateProfile,
  company: Company,
): MatchBreakdown {
  return _matchCompany(candidate, company, MOCK_JOBS);
}

export type { MatchBreakdown };

export function computeMatch(
  candidate: CandidateProfile,
  target: { kind: "job"; job: Job } | { kind: "company"; company: Company },
): MatchBreakdown {
  return target.kind === "job"
    ? matchCandidateToJob(candidate, target.job)
    : matchCandidateToCompany(candidate, target.company);
}

export function rankMatchesForCandidate(
  candidate: CandidateProfile,
  jobs: Job[] = MOCK_JOBS,
) {
  return jobs
    .map((job) => ({ job, match: matchCandidateToJob(candidate, job) }))
    .sort((a, b) => b.match.score - a.match.score);
}

export function reasonsToCopy(b: MatchBreakdown): string[] {
  const out: string[] = [];
  if (b.skillsOverlap.matched.length)
    out.push(`Strong skill overlap: ${b.skillsOverlap.matched.slice(0, 3).join(", ")}`);
  if (b.goalsAlignment >= 70)
    out.push("Career goals align closely with this role's growth path.");
  if (b.preferencesAlignment >= 70)
    out.push("Work-style, location, and industry preferences match.");
  if (b.skillsOverlap.missing.length)
    out.push(`Worth learning: ${b.skillsOverlap.missing.slice(0, 2).join(", ")}`);
  return [...out, ...b.reasons].slice(0, 5);
}

// ============================================================
// Spec-shaped match result with explicit 5-axis breakdown.
// Weighting: skills(40) + industry(20) + location(15) + goals(15) + seniority(10)
// ============================================================
export interface MatchResult {
  score: number;
  breakdown: {
    skills: number;
    industry: number;
    location: number;
    goals: number;
    seniority: number;
  };
  strengths: string[];
  gaps: string[];
}

const SENIORITY_FIT: Record<string, number> = {
  entry: 0,
  mid: 1,
  senior: 2,
};

function estimateCandidateSeniority(p: CandidateProfile): keyof typeof SENIORITY_FIT {
  // Year of graduation heuristic
  const yearsOut = new Date().getFullYear() - (p.graduationYear ?? new Date().getFullYear());
  if (yearsOut >= 5) return "senior";
  if (yearsOut >= 2) return "mid";
  return "entry";
}

export function computeMatchScore(
  profile: CandidateProfile,
  job: Job,
): MatchResult {
  const company = companyOf(job);
  const candSkills = new Set(profile.skills.map(lc));
  const required = job.requiredSkills.map(lc);
  const matched = required.filter((s) => candSkills.has(s));
  const missing = required.filter((s) => !candSkills.has(s));
  const skillsRate = required.length ? matched.length / required.length : 0;
  const skills = Math.round(40 * skillsRate);

  const industryHit = profile.preferences.industries.some(
    (i) => lc(i) === lc(company.industry),
  );
  const industry = industryHit ? 20 : 0;

  const locHit =
    profile.preferences.locations.some((l) => lc(job.location).includes(lc(l))) ||
    (profile.preferences.locations.includes("Remote") && job.workStyle === "remote");
  const location = locHit ? 15 : 0;

  const goalsHit = profile.careerGoals.filter(
    (g) => lc(job.title).includes(lc(g)) || lc(job.description).includes(lc(g)),
  ).length;
  const goalsRate = profile.careerGoals.length
    ? goalsHit / profile.careerGoals.length
    : 0;
  const goals = Math.round(15 * goalsRate);

  const candSen = SENIORITY_FIT[estimateCandidateSeniority(profile)];
  const jobSen = SENIORITY_FIT[job.experienceLevel] ?? 0;
  const senDelta = Math.abs(candSen - jobSen);
  const seniority = senDelta === 0 ? 10 : senDelta === 1 ? 5 : 0;

  const score = Math.min(100, skills + industry + location + goals + seniority);

  // Recover original (cased) skill labels for display
  const reqRaw = job.requiredSkills;
  const strengths = reqRaw.filter((s) => candSkills.has(lc(s)));
  const gaps = reqRaw.filter((s) => !candSkills.has(lc(s)));

  return {
    score,
    breakdown: { skills, industry, location, goals, seniority },
    strengths,
    gaps,
  };
}

export function computeCompanyMatch(
  profile: CandidateProfile,
  company: Company,
  jobs: Job[] = MOCK_JOBS,
): number {
  const open = jobs.filter((j) => j.companyId === company.id);
  if (!open.length) return 0;
  const avg = open.reduce((a, j) => a + computeMatchScore(profile, j).score, 0) / open.length;
  return Math.round(avg);
}

export function getRecommendedJobs(
  profile: CandidateProfile,
  jobs: Job[] = MOCK_JOBS,
): Job[] {
  return [...jobs].sort(
    (a, b) => computeMatchScore(profile, b).score - computeMatchScore(profile, a).score,
  );
}

export function getRecommendedCompanies(
  profile: CandidateProfile,
  companies: Company[] = MOCK_COMPANIES,
  jobs: Job[] = MOCK_JOBS,
): Company[] {
  return [...companies].sort(
    (a, b) =>
      computeCompanyMatch(profile, b, jobs) - computeCompanyMatch(profile, a, jobs),
  );
}

/**
 * Session recommendation: weighted by industry overlap with speaker title,
 * career-goal keyword hits in title/description, then upcoming-first.
 */
export function getRecommendedSessions(
  profile: CandidateProfile,
  sessions: Session[],
): Session[] {
  const goals = profile.careerGoals.map(lc);
  const industries = profile.preferences.industries.map(lc);

  function score(s: Session): number {
    const text = `${s.title} ${s.description} ${s.speaker?.title ?? ""}`.toLowerCase();
    const goalHits = goals.filter((g) => text.includes(g)).length;
    const indHits = industries.filter((i) => text.includes(i)).length;
    const statusBoost = s.status === "live" ? 5 : s.status === "upcoming" ? 3 : 0;
    return goalHits * 4 + indHits * 3 + statusBoost;
  }
  return [...sessions].sort((a, b) => score(b) - score(a));
}

// ============================================================
// Lead scoring (employer side)
// ============================================================
export interface LeadInteractions {
  visitedBooth: boolean;
  appliedToJob: boolean;
  bookedMeeting: boolean;
  savedCompany: boolean;
}

export type LeadTemperature = "hot" | "warm" | "cold";

export function computeLeadScore(
  _candidate: { id: string },
  interactions: LeadInteractions,
): LeadTemperature {
  if (interactions.visitedBooth && (interactions.appliedToJob || interactions.bookedMeeting))
    return "hot";
  if (interactions.visitedBooth && interactions.savedCompany) return "warm";
  return "cold";
}
