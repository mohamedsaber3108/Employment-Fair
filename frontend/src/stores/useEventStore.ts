import { create } from "zustand";
import type { Event, EventStatus, FeatureName } from "@/types";
import { MOCK_EVENTS, DEFAULT_EVENT_ID } from "@/data/events";
import { isFeatureAllowed } from "@/lib/feature-gates";

interface EventState {
  allEvents: Event[];
  activeEventId: string;
  setActiveEvent: (id: string) => void;
  canUseFeature: (feature: FeatureName) => boolean;
  setEventStatus: (id: string, status: EventStatus) => void;
  incrementBoothStat: (
    eventId: string,
    field: "registered" | "checkedIn" | "activeNow",
    by?: number,
  ) => void;
  // ---- computed helpers ----
  currentEvent: () => Event;
  isLive: () => boolean;
  isPublished: () => boolean;
  isEnded: () => boolean;
  daysUntilFair: () => number;
}

export const useEventStore = create<EventState>((set, get) => ({
  allEvents: MOCK_EVENTS,
  activeEventId: DEFAULT_EVENT_ID,
  setActiveEvent: (id) => set({ activeEventId: id }),
  canUseFeature: (feature) => {
    const evt = get().currentEvent();
    return isFeatureAllowed(feature, evt.status);
  },
  setEventStatus: (id, status) =>
    set((s) => ({
      allEvents: s.allEvents.map((e) => (e.id === id ? { ...e, status } : e)),
    })),
  incrementBoothStat: (eventId, field, by = 1) =>
    set((s) => ({
      allEvents: s.allEvents.map((e) =>
        e.id === eventId
          ? { ...e, stats: { ...e.stats, [field]: (e.stats[field] ?? 0) + by } }
          : e,
      ),
    })),

  currentEvent: () => {
    const { allEvents, activeEventId } = get();
    return allEvents.find((e) => e.id === activeEventId) ?? allEvents[0];
  },
  isLive: () => get().currentEvent().status === "live",
  isPublished: () => get().currentEvent().status === "published",
  isEnded: () => {
    const s = get().currentEvent().status;
    return s === "ended" || s === "archived";
  },
  daysUntilFair: () => {
    const evt = get().currentEvent();
    const ms = new Date(evt.startDate).getTime() - Date.now();
    return Math.max(0, Math.ceil(ms / (24 * 3600 * 1000)));
  },
}));

/** Convenience selector for the active Event object. */
export const useActiveEvent = (): Event => {
  const { allEvents, activeEventId } = useEventStore();
  return allEvents.find((e) => e.id === activeEventId) ?? allEvents[0];
};
