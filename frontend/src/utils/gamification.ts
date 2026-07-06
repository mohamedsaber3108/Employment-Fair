/**
 * Badge / achievement definitions and award checker.
 * Icon strings are Lucide component names — never emojis (brand rule).
 */
import type { Achievement, CandidateProfile } from "@/types";

export interface BadgeCondition {
  id: string;
  label: string;
  description: string;
  icon: string; // Lucide icon name
  check: (ctx: BadgeContext) => boolean;
}

export interface BadgeContext {
  profile: CandidateProfile;
  boothVisits: number;
  sessionsAttended: number;
  connectionsAccepted: number;
  prepareHubProgress: number; // 0–100
  registeredDaysBeforeFair?: number;
}

export const BADGE_DEFINITIONS: BadgeCondition[] = [
  {
    id: "early_bird",
    label: "Early Bird",
    description: "Registered 14+ days before the fair",
    icon: "Sunrise",
    check: (c) => (c.registeredDaysBeforeFair ?? 0) >= 14,
  },
  {
    id: "networker",
    label: "Networker",
    description: "Visited 10+ booths",
    icon: "Users",
    check: (c) => c.boothVisits >= 10,
  },
  {
    id: "prepared",
    label: "Prepared",
    description: "Completed the Prepare Hub fully",
    icon: "ClipboardCheck",
    check: (c) => c.prepareHubProgress >= 100,
  },
  {
    id: "session_pro",
    label: "Session Pro",
    description: "Attended 5+ sessions",
    icon: "Mic",
    check: (c) => c.sessionsAttended >= 5,
  },
  {
    id: "connected",
    label: "Well Connected",
    description: "Made 5+ accepted connections",
    icon: "Handshake",
    check: (c) => c.connectionsAccepted >= 5,
  },
  {
    id: "top_candidate",
    label: "Top Candidate",
    description: "Profile score 90%+",
    icon: "Star",
    check: (c) => c.profile.profileScore >= 90,
  },
  {
    id: "veteran",
    label: "Fair Veteran",
    description: "Attended 2+ USAM fairs",
    icon: "Trophy",
    check: (c) => c.profile.fairHistory.length >= 2,
  },
];

/**
 * Returns the list of newly-earned badges (i.e. earned now but not already
 * in `profile.badges`). Pure — no side effects.
 */
export function checkAndAwardBadges(
  profile: CandidateProfile,
  stats: Omit<BadgeContext, "profile">,
): Achievement[] {
  const ctx: BadgeContext = { profile, ...stats };
  const already = new Set(profile.badges ?? []);
  const earned: Achievement[] = [];
  for (const def of BADGE_DEFINITIONS) {
    if (already.has(def.id)) continue;
    if (def.check(ctx)) {
      earned.push({
        id: def.id,
        label: def.label,
        description: def.description,
        icon: def.icon,
        condition: def.description,
        earnedAt: new Date().toISOString(),
      });
    }
  }
  return earned;
}
