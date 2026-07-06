/** Mock analytics — used by employer + admin dashboards. */
export interface DailyMetric {
  date: string; // YYYY-MM-DD
  visitors: number;
  cvs: number;
  meetings: number;
  shortlists: number;
}

const day = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

export const EMPLOYER_DAILY: DailyMetric[] = Array.from({ length: 14 }, (_, i) => {
  const offset = i - 13;
  const base = 20 + Math.round(40 * Math.sin(i / 2.4) + i * 3);
  return {
    date: day(offset),
    visitors: Math.max(8, base + 24),
    cvs: Math.max(2, Math.round(base / 4)),
    meetings: Math.max(0, Math.round(base / 8)),
    shortlists: Math.max(0, Math.round(base / 12)),
  };
});

export const FUNNEL_DEFAULT = [
  { stage: "Visited", value: 1247 },
  { stage: "Saved", value: 612 },
  { stage: "Applied", value: 318 },
  { stage: "Shortlisted", value: 124 },
  { stage: "Interview", value: 47 },
  { stage: "Offer", value: 12 },
];

export const PLATFORM_KPI = {
  events: 14,
  totalRegistered: 18420,
  totalCheckIns: 14102,
  totalCompanies: 412,
  totalHires: 287,
  yoyGrowthPct: 38,
};
