import { useMemo } from "react";
import { useCandidateStore } from "@/stores/useCandidateStore";
import {
  matchCandidateToJob,
  matchCandidateToCompany,
} from "@/lib/matching-algorithm";
import { MOCK_JOBS, MOCK_COMPANIES } from "@/data/companies";
import type { Company, Job, MatchBreakdown } from "@/types";

function applyVariance(b: MatchBreakdown, v: number): MatchBreakdown {
  if (!v) return b;
  return { ...b, score: Math.max(0, Math.min(100, Math.round(b.score + v))) };
}

export function useJobMatch(job: Job): MatchBreakdown {
  const profile = useCandidateStore((s) => s.profile);
  const variance = useCandidateStore((s) => s.matchVariance);
  const key = useCandidateStore((s) => s.matchRefreshKey);
  const company = MOCK_COMPANIES.find((c) => c.id === job.companyId)!;
  return useMemo(
    () => applyVariance(matchCandidateToJob(profile, job, company), variance),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [profile, job, company, variance, key],
  );
}

export function useCompanyMatch(company: Company): MatchBreakdown {
  const profile = useCandidateStore((s) => s.profile);
  const variance = useCandidateStore((s) => s.matchVariance);
  const key = useCandidateStore((s) => s.matchRefreshKey);
  return useMemo(
    () => applyVariance(matchCandidateToCompany(profile, company, MOCK_JOBS), variance),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [profile, company, variance, key],
  );
}

export function useTopCompanyMatches(n = 6) {
  const profile = useCandidateStore((s) => s.profile);
  const variance = useCandidateStore((s) => s.matchVariance);
  const key = useCandidateStore((s) => s.matchRefreshKey);
  return useMemo(() => {
    return MOCK_COMPANIES
      .map((c) => ({
        company: c,
        match: applyVariance(matchCandidateToCompany(profile, c, MOCK_JOBS), variance),
      }))
      .sort((a, b) => b.match.score - a.match.score)
      .slice(0, n);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, n, variance, key]);
}

export function useTopJobMatches(n = 8) {
  const profile = useCandidateStore((s) => s.profile);
  const variance = useCandidateStore((s) => s.matchVariance);
  const key = useCandidateStore((s) => s.matchRefreshKey);
  return useMemo(() => {
    return MOCK_JOBS
      .map((j) => {
        const co = MOCK_COMPANIES.find((c) => c.id === j.companyId)!;
        return {
          job: j,
          company: co,
          match: applyVariance(matchCandidateToJob(profile, j, co), variance),
        };
      })
      .sort((a, b) => b.match.score - a.match.score)
      .slice(0, n);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, n, variance, key]);
}
