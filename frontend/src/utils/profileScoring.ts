import type { CandidateProfile } from "@/types";
import {
  calculateProfileScore,
  gateForScore,
  MATCH_GATES,
  PROFILE_SCORE_WEIGHTS,
} from "@/lib/profile-score";

export {
  calculateProfileScore,
  calculateProfileScore as computeProfileScore,
  gateForScore,
  PROFILE_SCORE_WEIGHTS,
  MATCH_GATES,
};

export type DimensionStatus = "complete" | "partial" | "empty";

export interface ProfileScoreDimension {
  dimension: keyof typeof PROFILE_SCORE_WEIGHTS;
  label: string;
  earned: number;
  max: number;
  status: DimensionStatus;
}

const LABELS: Record<keyof typeof PROFILE_SCORE_WEIGHTS, string> = {
  basicInfo: "Basic info",
  photo: "Profile photo",
  skills: "Skills (min 5)",
  careerGoals: "Career goals (min 2)",
  cv: "CV uploaded",
  linkedin: "LinkedIn link",
  preferences: "Job preferences",
};

export function getProfileScoreBreakdown(
  p: CandidateProfile,
): ProfileScoreDimension[] {
  const W = PROFILE_SCORE_WEIGHTS;
  const items: ProfileScoreDimension[] = [];

  const basicComplete = !!(p.name && p.university && p.major && p.graduationYear);
  items.push({
    dimension: "basicInfo",
    label: LABELS.basicInfo,
    earned: basicComplete ? W.basicInfo : 0,
    max: W.basicInfo,
    status: basicComplete ? "complete" : "empty",
  });

  items.push({
    dimension: "photo",
    label: LABELS.photo,
    earned: p.avatarUrl ? W.photo : 0,
    max: W.photo,
    status: p.avatarUrl ? "complete" : "empty",
  });

  const skillCount = p.skills?.length ?? 0;
  const skillEarned =
    skillCount >= 5 ? W.skills : Math.round((skillCount / 5) * W.skills);
  items.push({
    dimension: "skills",
    label: LABELS.skills,
    earned: skillEarned,
    max: W.skills,
    status: skillCount >= 5 ? "complete" : skillCount ? "partial" : "empty",
  });

  const goalCount = p.careerGoals?.length ?? 0;
  const goalEarned =
    goalCount >= 2 ? W.careerGoals : Math.round((goalCount / 2) * W.careerGoals);
  items.push({
    dimension: "careerGoals",
    label: LABELS.careerGoals,
    earned: goalEarned,
    max: W.careerGoals,
    status: goalCount >= 2 ? "complete" : goalCount ? "partial" : "empty",
  });

  items.push({
    dimension: "cv",
    label: LABELS.cv,
    earned: p.cvFileName ? W.cv : 0,
    max: W.cv,
    status: p.cvFileName ? "complete" : "empty",
  });

  items.push({
    dimension: "linkedin",
    label: LABELS.linkedin,
    earned: p.linkedinUrl ? W.linkedin : 0,
    max: W.linkedin,
    status: p.linkedinUrl ? "complete" : "empty",
  });

  const prefs = p.preferences;
  const prefComplete = !!(
    prefs?.jobTypes?.length &&
    prefs?.locations?.length &&
    prefs?.industries?.length
  );
  const prefPartial =
    !prefComplete &&
    !!(prefs?.jobTypes?.length || prefs?.locations?.length || prefs?.industries?.length);
  items.push({
    dimension: "preferences",
    label: LABELS.preferences,
    earned: prefComplete ? W.preferences : 0,
    max: W.preferences,
    status: prefComplete ? "complete" : prefPartial ? "partial" : "empty",
  });

  return items;
}

export type MatchGateStatus = "locked" | "limited" | "full" | "priority";

export function getMatchGateStatus(score: number): MatchGateStatus {
  if (score >= MATCH_GATES.PRIORITY.threshold) return "priority";
  if (score >= MATCH_GATES.FULL.threshold) return "full";
  if (score >= MATCH_GATES.BASIC.threshold) return "limited";
  return "locked";
}

export interface NextScoreAction {
  action: string;
  pointsGained: number;
  dimension: keyof typeof PROFILE_SCORE_WEIGHTS;
  to: string;
}

const ACTION_COPY: Record<
  keyof typeof PROFILE_SCORE_WEIGHTS,
  { action: string; to: string }
> = {
  basicInfo:   { action: "Complete your basic info",         to: "/candidate/profile" },
  photo:       { action: "Upload a profile photo",            to: "/candidate/profile" },
  skills:      { action: "Add at least 5 skills",             to: "/candidate/profile" },
  careerGoals: { action: "Set at least 2 career goals",       to: "/candidate/profile" },
  cv:          { action: "Upload your CV",                    to: "/candidate/profile" },
  linkedin:    { action: "Add your LinkedIn URL",             to: "/candidate/profile" },
  preferences: { action: "Set your job preferences",          to: "/candidate/profile" },
};

/** Returns the single highest-impact missing dimension. */
export function getNextScoreAction(p: CandidateProfile): NextScoreAction | null {
  const breakdown = getProfileScoreBreakdown(p);
  const incomplete = breakdown
    .filter((d) => d.earned < d.max)
    .sort((a, b) => b.max - a.max);
  if (!incomplete.length) return null;
  const top = incomplete[0];
  const copy = ACTION_COPY[top.dimension];
  return {
    action: copy.action,
    pointsGained: top.max - top.earned,
    dimension: top.dimension,
    to: copy.to,
  };
}
