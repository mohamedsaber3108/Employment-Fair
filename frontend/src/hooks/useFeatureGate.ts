import { useEventStore } from "@/stores/useEventStore";
import type { FeatureName } from "@/types";

/** Rule 2 from spec § 8 — wrap any gated UI with this hook. */
export function useFeatureGate(feature: FeatureName) {
  const canUse = useEventStore((s) => s.canUseFeature(feature));
  return canUse;
}
