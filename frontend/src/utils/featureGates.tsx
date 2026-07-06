import type { ReactNode } from "react";
import { useEventStore } from "@/stores/useEventStore";
import { FEATURE_GATES, isFeatureAllowed } from "@/lib/feature-gates";
import type { EventStatus, FeatureName } from "@/types";

export { FEATURE_GATES, isFeatureAllowed };
export type { FeatureName, EventStatus };

/** Pure check — given a feature and event status, is it usable? */
export function canUseFeature(
  feature: FeatureName,
  eventStatus: EventStatus,
): boolean {
  return isFeatureAllowed(feature, eventStatus);
}

/** React hook — subscribes to the active event's status. */
export function useFeatureGate(feature: FeatureName): boolean {
  return useEventStore((s) => s.canUseFeature(feature));
}

interface FeatureGateProps {
  feature: FeatureName;
  children: ReactNode;
  fallback?: ReactNode;
}

/** Conditionally renders children or a fallback based on event lifecycle. */
export function FeatureGate({ feature, children, fallback = null }: FeatureGateProps) {
  const allowed = useFeatureGate(feature);
  return <>{allowed ? children : fallback}</>;
}
