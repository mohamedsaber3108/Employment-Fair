import { create } from "zustand";
import type { Notification, NotificationType } from "@/types";
import { MOCK_NOTIFICATIONS } from "@/data/interactions";

interface PushInput {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  actionUrl?: string;
}

interface ReminderInput extends PushInput {
  delayMs: number;
}

interface NotificationState {
  notifications: Notification[];
  unreadCount: () => number;
  /** Canonical push. */
  push: (input: PushInput) => Notification;
  /** Spec alias for push. */
  addNotification: (input: PushInput) => Notification;
  markRead: (id: string) => void;
  markAllRead: () => void;
  /** Schedules a future notification via setTimeout. */
  scheduleReminder: (input: ReminderInput) => void;
  /** Spec alias for scheduleReminder. */
  scheduleNotification: (input: PushInput, delayMs: number) => void;
  /** Boot-time reminder simulation hook (T-7d, T-1d, T-1h per meeting). */
  initSimulations: (ctx: {
    fairStartIso?: string;
    userId: string;
    meetings: Array<{ id: string; slot: string; companyName: string }>;
  }) => void;
  preferences: {
    categories: Record<NotificationType, boolean>;
    frequency: "instant" | "daily" | "weekly";
  };
  setPreference: (cat: NotificationType, on: boolean) => void;
  setFrequency: (f: "instant" | "daily" | "weekly") => void;
}

const ALL_TYPES: NotificationType[] = [
  "fair-reminder",
  "meeting-reminder",
  "meeting-result",
  "shortlist",
  "interview",
  "offer",
  "saved",
  "cv-received",
  "announcement",
  "gamification",
];

let SIMS_INITIALIZED = false;

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [...MOCK_NOTIFICATIONS],
  unreadCount: () => get().notifications.filter((n) => !n.read).length,
  push: (input) => {
    const n: Notification = {
      id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      read: false,
      triggeredAt: new Date().toISOString(),
      ...input,
    };
    set((s) => ({ notifications: [n, ...s.notifications] }));
    return n;
  },
  addNotification: (input) => get().push(input),
  markRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    })),
  markAllRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    })),
  scheduleReminder: ({ delayMs, ...rest }) => {
    if (typeof window === "undefined") return;
    window.setTimeout(() => get().push(rest), Math.max(500, delayMs));
  },
  scheduleNotification: (input, delayMs) => {
    get().scheduleReminder({ ...input, delayMs });
  },
  initSimulations: ({ fairStartIso, userId, meetings }) => {
    if (SIMS_INITIALIZED || typeof window === "undefined") return;
    SIMS_INITIALIZED = true;
    const now = Date.now();

    if (fairStartIso) {
      const fairMs = new Date(fairStartIso).getTime();
      const t7 = fairMs - now - 7 * 24 * 3600_000;
      const t1 = fairMs - now - 24 * 3600_000;
      if (t7 > 0 && t7 < 30 * 24 * 3600_000) {
        get().scheduleReminder({
          userId,
          type: "fair-reminder",
          title: "USAM fair in 7 days",
          body: "Finish prepare hub and confirm your sessions.",
          delayMs: t7,
        });
      }
      if (t1 > 0 && t1 < 30 * 24 * 3600_000) {
        get().scheduleReminder({
          userId,
          type: "fair-reminder",
          title: "Tomorrow — see you there",
          body: "Doors open in 24 hours. Bring your charged phone.",
          delayMs: t1,
        });
      }
    }

    meetings
      .filter((m) => new Date(m.slot).getTime() - now > 3600_000)
      .forEach((m) => {
        get().scheduleReminder({
          userId,
          type: "meeting-reminder",
          title: "Meeting in 1 hour",
          body: `Your meeting with ${m.companyName} starts in 60 minutes.`,
          delayMs: new Date(m.slot).getTime() - now - 3600_000,
        });
      });
  },
  preferences: {
    categories: ALL_TYPES.reduce(
      (acc, t) => ({ ...acc, [t]: true }),
      {} as Record<NotificationType, boolean>,
    ),
    frequency: "instant",
  },
  setPreference: (cat, on) =>
    set((s) => ({
      preferences: {
        ...s.preferences,
        categories: { ...s.preferences.categories, [cat]: on },
      },
    })),
  setFrequency: (f) =>
    set((s) => ({ preferences: { ...s.preferences, frequency: f } })),
}));
