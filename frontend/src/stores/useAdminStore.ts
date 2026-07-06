import { create } from "zustand";
import { MOCK_EVENTS } from "@/data/events";
import { MOCK_COMPANIES } from "@/data/companies";
import { MOCK_SESSIONS } from "@/data/sessions";
import type {
  CheckIn,
  Company,
  CompanyTier,
  Event,
  EventStatus,
  Session,
} from "@/types";

interface Announcement {
  id: string;
  eventId: string;
  body: string;
  audience: "all" | "candidates" | "employers";
  at: string;
}

interface SponsorInquiry {
  id: string;
  companyName: string;
  contactEmail: string;
  tier: CompanyTier;
  message: string;
  createdAt: string;
  status: "new" | "in-review" | "won" | "lost";
}

interface LiveStats {
  activeNow: number;
  checkInsLastHour: number;
  meetingsHappening: number;
  cvsDroppedToday: number;
  topSessions: Array<{ sessionId: string; viewers: number }>;
  updatedAt: string;
}

interface AdminState {
  events: Event[];
  companies: Company[];
  sessions: Session[];
  selectedEventId: string;
  setSelectedEvent: (id: string) => void;

  registrations: Array<{ id: string; userId: string; eventId: string; at: string }>;
  checkIns: CheckIn[];
  announcements: Announcement[];
  sponsorInquiries: SponsorInquiry[];
  liveStats: LiveStats;

  // ---- events ----
  createEvent: (data: Partial<Event>) => Event;
  updateEventStatus: (id: string, status: EventStatus) => void;
  setEventStatus: (id: string, status: EventStatus) => void; // alias
  cloneEvent: (eventId: string) => Event | null;

  // ---- companies ----
  approveCompany: (companyId: string, boothTier: CompanyTier) => void;
  rejectCompany: (companyId: string, reason?: string) => void;

  // ---- attendance ----
  checkInAttendee: (
    userId: string,
    method: CheckIn["method"],
    badgeTier?: CheckIn["badgeTier"],
  ) => CheckIn;

  // ---- comms ----
  publishAnnouncement: (data: Omit<Announcement, "id" | "at">) => Announcement;

  // ---- live stats ----
  updateLiveStats: () => void;
}

const seedSponsorInquiries: SponsorInquiry[] = [
  {
    id: "spi_1",
    companyName: "Orange Egypt",
    contactEmail: "partnerships@orange.eg",
    tier: "premium",
    message: "Interested in Platinum sponsorship for next edition.",
    createdAt: new Date(Date.now() - 2 * 24 * 3600_000).toISOString(),
    status: "new",
  },
  {
    id: "spi_2",
    companyName: "Talabat",
    contactEmail: "talent@talabat.com",
    tier: "featured",
    message: "Looking for a featured booth + workshop slot.",
    createdAt: new Date(Date.now() - 5 * 24 * 3600_000).toISOString(),
    status: "in-review",
  },
];

const initialLiveStats: LiveStats = {
  activeNow: 412,
  checkInsLastHour: 87,
  meetingsHappening: 23,
  cvsDroppedToday: 318,
  topSessions: MOCK_SESSIONS.slice(0, 3).map((s, i) => ({
    sessionId: s.id,
    viewers: 220 - i * 40,
  })),
  updatedAt: new Date().toISOString(),
};

export const useAdminStore = create<AdminState>((set, get) => ({
  events: MOCK_EVENTS,
  companies: MOCK_COMPANIES,
  sessions: MOCK_SESSIONS,
  selectedEventId: MOCK_EVENTS[0].id,

  registrations: [],
  checkIns: [],
  announcements: [],
  sponsorInquiries: seedSponsorInquiries,
  liveStats: initialLiveStats,

  setSelectedEvent: (id) => set({ selectedEventId: id }),

  createEvent: (data) => {
    const base = MOCK_EVENTS[0];
    const evt: Event = {
      ...base,
      id: `evt_${Date.now()}`,
      title: data.title ?? "Untitled Event",
      status: "draft",
      startDate: data.startDate ?? base.startDate,
      endDate: data.endDate ?? base.endDate,
      location: data.location ?? base.location,
      description: data.description ?? "",
      stats: { registered: 0, checkedIn: 0, companies: 0, sessions: 0 },
      branding: data.branding ?? base.branding,
    };
    set((s) => ({ events: [evt, ...s.events] }));
    return evt;
  },

  updateEventStatus: (id, status) =>
    set((s) => ({
      events: s.events.map((e) => (e.id === id ? { ...e, status } : e)),
    })),
  setEventStatus: (id, status) => get().updateEventStatus(id, status),

  cloneEvent: (eventId) => {
    const src = get().events.find((e) => e.id === eventId);
    if (!src) return null;
    const evt: Event = {
      ...src,
      id: `evt_${Date.now()}`,
      title: `${src.title} (Copy)`,
      status: "draft",
      stats: { registered: 0, checkedIn: 0, companies: 0, sessions: 0 },
    };
    set((s) => ({ events: [evt, ...s.events] }));
    return evt;
  },

  approveCompany: (companyId, boothTier) =>
    set((s) => ({
      companies: s.companies.map((c) =>
        c.id === companyId ? { ...c, tier: boothTier } : c,
      ),
    })),

  rejectCompany: (companyId, _reason) =>
    set((s) => ({
      companies: s.companies.filter((c) => c.id !== companyId),
    })),

  checkInAttendee: (userId, method, badgeTier = "candidate") => {
    const ci: CheckIn = {
      id: `ci_${Date.now()}`,
      userId,
      eventId: get().selectedEventId,
      method,
      timestamp: new Date().toISOString(),
      badgeTier,
    };
    set((s) => ({ checkIns: [ci, ...s.checkIns] }));
    return ci;
  },

  publishAnnouncement: (data) => {
    const ann: Announcement = {
      id: `ann_${Date.now()}`,
      at: new Date().toISOString(),
      ...data,
    };
    set((s) => ({ announcements: [ann, ...s.announcements] }));
    return ann;
  },

  updateLiveStats: () =>
    set((s) => {
      const jitter = (n: number, pct = 0.08) =>
        Math.max(0, Math.round(n + (Math.random() * 2 - 1) * n * pct));
      return {
        liveStats: {
          activeNow: jitter(s.liveStats.activeNow),
          checkInsLastHour: jitter(s.liveStats.checkInsLastHour, 0.2),
          meetingsHappening: jitter(s.liveStats.meetingsHappening, 0.15),
          cvsDroppedToday: s.liveStats.cvsDroppedToday + Math.floor(Math.random() * 5),
          topSessions: s.liveStats.topSessions.map((t) => ({
            ...t,
            viewers: jitter(t.viewers, 0.12),
          })),
          updatedAt: new Date().toISOString(),
        },
      };
    }),
}));
