import type { Event } from "@/types";

// Dates anchored relative to a static "now" — keeps mock data stable.
const now = new Date();
const addDays = (d: number) => {
  const x = new Date(now);
  x.setDate(x.getDate() + d);
  return x.toISOString();
};

export const MOCK_EVENTS: Event[] = [
  {
    id: "evt_live_2026",
    title: "Implement Fair · Spring Edition 2026",
    status: "live",
    startDate: addDays(0),
    endDate: addDays(2),
    location: "Cairo International Convention Centre (CICC)",
    description:
      "The largest virtual + on-site career fair in the GCC. Three days of meetings, sessions, and direct hiring.",
    stats: {
      registered: 1247,
      checkedIn: 832,
      companies: 67,
      sessions: 24,
      activeNow: 341,
    },
    branding: {
      cover:
        "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1600&q=80",
      accentColor: "#0a3836",
    },
  },
  {
    id: "evt_published_spring",
    title: "Implement Fair · Tech Edition 2026",
    status: "published",
    startDate: addDays(28),
    endDate: addDays(29),
    location: "Cairo, Egypt (Hybrid)",
    description:
      "Tech-focused fair connecting Arab engineering students with regional and global tech employers.",
    stats: {
      registered: 312,
      checkedIn: 0,
      companies: 34,
      sessions: 18,
    },
    branding: {
      cover:
        "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=1600&q=80",
    },
  },
  {
    id: "evt_ended_winter",
    title: "Implement Fair · Winter Edition 2025",
    status: "ended",
    startDate: addDays(-45),
    endDate: addDays(-43),
    location: "Cairo International Convention Centre (CICC)",
    description: "Recap of our Winter 2025 edition.",
    stats: {
      registered: 3421,
      checkedIn: 2987,
      companies: 98,
      sessions: 36,
    },
    branding: {
      cover:
        "https://images.unsplash.com/photo-1531058020387-3be344556be6?w=1600&q=80",
    },
  },
];

export const DEFAULT_EVENT_ID = "evt_live_2026";
