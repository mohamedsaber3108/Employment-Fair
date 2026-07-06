/**
 * Platform-wide constants — re-exports from /lib for stable import surface.
 * Per spec, /utils is the import path components should use; /lib is the
 * implementation detail.
 */
export { POINTS_TABLE } from "@/lib/points-table";
export { BADGE_DEFINITIONS } from "@/lib/badges";
export { PROFILE_SCORE_WEIGHTS, MATCH_GATES } from "@/lib/profile-score";
export { FEATURE_GATES } from "@/lib/feature-gates";

export const PLATFORM = {
  name: "USAM",
  tagline: "Implement Fair · Career Event Platform",
  supportEmail: "hello@usam.example",
} as const;

export const NAV_LIMITS = {
  candidateGroups: 5,
  employerGroups: 5,
} as const;

export const PROFILE_SCORE_THRESHOLDS = {
  locked: 40,
  limited: 70,
  full: 90,
  priority: 95,
} as const;

export const MESSAGE_RETENTION_DAYS = 30;
