import type { Notification } from "@/types";

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "n_1",
    userId: "u_cand_1",
    type: "fair-reminder",
    title: "Implement Fair is live in Cairo",
    body: "Doors are open. Your saved companies are waiting.",
    read: false,
    actionUrl: "/fair/evt_live_2026",
    triggeredAt: new Date().toISOString(),
  },
  {
    id: "n_2",
    userId: "u_cand_1",
    type: "meeting-reminder",
    title: "Meeting in 1 hour",
    body: "Aramco Digital · Booth A12 · 14:30",
    read: false,
    triggeredAt: new Date(Date.now() - 5 * 60_000).toISOString(),
  },
  {
    id: "n_3",
    userId: "u_cand_1",
    type: "shortlist",
    title: "You've been shortlisted",
    body: "Careem moved you to the Interview stage.",
    read: true,
    triggeredAt: new Date(Date.now() - 2 * 3600_000).toISOString(),
  },
];
