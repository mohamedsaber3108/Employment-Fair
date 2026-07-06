import { useMemo } from "react";
import { useCandidateStore } from "@/stores/useCandidateStore";
import {
  computeProfileScore,
  getProfileScoreBreakdown,
  getMatchGateStatus,
  getNextScoreAction,
  MATCH_GATES,
  type MatchGateStatus,
  type ProfileScoreDimension,
  type NextScoreAction,
} from "@/utils/profileScoring";

export interface UseProfileScoreResult {
  score: number;
  breakdown: ProfileScoreDimension[];
  gateStatus: MatchGateStatus;
  /** Legacy alias for gateStatus (uppercase key: LOCKED/BASIC/FULL/PRIORITY). */
  gate: "LOCKED" | "BASIC" | "FULL" | "PRIORITY";
  message: string;
  nextAction: NextScoreAction | null;
  isPriority: boolean;
  isLocked: boolean;
}

/**
 * Auto-recomputes whenever the candidate profile changes.
 * Subscribes to useCandidateStore and uses memoization to avoid
 * recalculating on unrelated store updates.
 */
export function useProfileScore(): UseProfileScoreResult {
  const profile = useCandidateStore((s) => s.profile);

  return useMemo(() => {
    const score = computeProfileScore(profile);
    const breakdown = getProfileScoreBreakdown(profile);
    const gateStatus = getMatchGateStatus(score);
    const gateKey =
      gateStatus === "priority"
        ? "PRIORITY"
        : gateStatus === "full"
          ? "FULL"
          : gateStatus === "limited"
            ? "BASIC"
            : "LOCKED";
    return {
      score,
      breakdown,
      gateStatus,
      gate: gateKey,
      message: MATCH_GATES[gateKey].message,
      nextAction: getNextScoreAction(profile),
      isPriority: gateStatus === "priority",
      isLocked: gateStatus === "locked",
    };
  }, [profile]);
}
