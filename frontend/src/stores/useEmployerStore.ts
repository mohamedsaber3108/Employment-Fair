import { create } from "zustand";
import type {
  Booth,
  Company,
  Connection,
  Interview,
  Lead,
  Meeting,
  Message,
  Offer,
  Recruiter,
  ShortlistEntry,
  ShortlistStage,
} from "@/types";
import {
  MOCK_BOOTHS,
  MOCK_COMPANIES,
  MOCK_JOBS,
  MOCK_RECRUITERS,
} from "@/data/companies";
import {
  MOCK_INTERVIEWS,
  MOCK_LEADS,
  MOCK_SHORTLIST,
  MOCK_CONNECTIONS,
  MOCK_MEETINGS,
} from "@/data/interactions";
import { useNotificationStore } from "./useNotificationStore";

interface EmployerAnalytics {
  cvDrops: number;
  meetings: number;
  shortlisted: number;
  interviews: number;
  offers: number;
  hires: number;
}

interface EmployerState {
  activeCompanyId: string;
  setActiveCompany: (id: string) => void;
  companies: Company[];
  recruiters: Recruiter[];
  booth: Booth | null;
  boothLive: boolean;

  leads: Lead[];
  shortlist: ShortlistEntry[];
  meetings: Meeting[];
  connections: Connection[];
  messages: Message[];
  interviewPipeline: Interview[];
  offers: Offer[];
  /** Meeting ids marked "to review" after candidate completes them. */
  reviewQueue: string[];
  analytics: EmployerAnalytics;

  // ---- booth ----
  updateBoothDescription: (description: string) => void;
  setBoothStatus: (status: Booth["status"]) => void;
  toggleBoothLive: () => void;

  // ---- shortlist / leads ----
  addToShortlist: (candidateId: string, stage?: ShortlistStage) => void;
  shortlistCandidate: (
    candidateId: string,
    stage?: ShortlistStage,
    jobId?: string,
  ) => void;
  moveShortlistStage: (entryId: string, stage: ShortlistStage) => void;
  rateLead: (leadId: string, rating: 1 | 2 | 3 | 4 | 5) => void;
  setLeadStatus: (leadId: string, status: Lead["status"]) => void;
  setLeadNotes: (leadId: string, notes: string) => void;

  // ---- inbound signals from candidate side ----
  receiveCVDrop: (
    candidateId: string,
    boothId: string,
    coverNote?: string,
  ) => Lead;
  receiveInterestSignal: (
    candidateId: string,
    jobId: string,
    matchScore: number,
  ) => Lead;

  // ---- interview pipeline ----
  inviteToInterview: (
    candidateId: string,
    jobId: string,
    slots: string[],
    applicationId?: string,
  ) => Interview;
  markInterviewOutcome: (
    interviewId: string,
    outcome: "offer" | "rejected" | "hold",
  ) => void;
  moveToPipelineReview: (meetingId: string) => void;

  // ---- interview confirm / cancel (candidate-driven) ----
  confirmInterview: (interviewId: string, slot: string) => void;
  cancelInterview: (interviewId: string, reason?: string) => void;

  // ---- offer responses (candidate-driven) ----
  respondToOffer: (offerId: string, action: "accept" | "decline", message?: string) => void;

  // ---- connection responses (candidate-driven) ----
  setConnectionStatus: (
    connectionId: string,
    status: "accepted" | "declined" | "blocked",
  ) => void;
  requestConnection: (candidateId: string, recruiterId?: string) => Connection;

  // ---- messaging ----
  sendMessage: (connectionId: string, body: string, senderId?: string) => Message;
}

const DEFAULT_COMPANY = "co_tahaluf";

function recomputeAnalytics(state: EmployerState): EmployerAnalytics {
  return {
    cvDrops: state.leads.filter((l) => l.source === "booth-drop").length,
    meetings: state.meetings.length,
    shortlisted: state.shortlist.length,
    interviews: state.interviewPipeline.length,
    offers: state.offers.length,
    hires: state.offers.filter((o) => o.status === "accepted").length,
  };
}

export const useEmployerStore = create<EmployerState>((set, get) => ({
  activeCompanyId: DEFAULT_COMPANY,
  setActiveCompany: (id) => set({ activeCompanyId: id }),
  companies: MOCK_COMPANIES,
  recruiters: MOCK_RECRUITERS,
  booth: MOCK_BOOTHS.find((b) => b.companyId === DEFAULT_COMPANY) ?? null,
  boothLive: false,

  leads: MOCK_LEADS.filter((l) => l.companyId === DEFAULT_COMPANY),
  shortlist: MOCK_SHORTLIST.filter((s) => s.companyId === DEFAULT_COMPANY),
  meetings: MOCK_MEETINGS.filter((m) => m.companyId === DEFAULT_COMPANY),
  connections: MOCK_CONNECTIONS.filter(
    (c) => c.companyId === DEFAULT_COMPANY,
  ),
  messages: [],
  interviewPipeline: MOCK_INTERVIEWS.filter(
    (i) => i.companyId === DEFAULT_COMPANY,
  ),
  offers: [],
  reviewQueue: [],
  analytics: {
    cvDrops: MOCK_LEADS.filter(
      (l) => l.companyId === DEFAULT_COMPANY && l.source === "booth-drop",
    ).length,
    meetings: MOCK_MEETINGS.filter((m) => m.companyId === DEFAULT_COMPANY)
      .length,
    shortlisted: MOCK_SHORTLIST.filter(
      (s) => s.companyId === DEFAULT_COMPANY,
    ).length,
    interviews: MOCK_INTERVIEWS.filter(
      (i) => i.companyId === DEFAULT_COMPANY,
    ).length,
    offers: 0,
    hires: 0,
  },

  updateBoothDescription: (description) =>
    set((s) => (s.booth ? { booth: { ...s.booth, description } } : s)),

  setBoothStatus: (status) =>
    set((s) => (s.booth ? { booth: { ...s.booth, status } } : s)),

  toggleBoothLive: () => {
    const wasLive = get().boothLive;
    const live = !wasLive;
    set((s) => ({
      boothLive: live,
      booth: s.booth ? { ...s.booth, status: live ? "live" : "ready" } : s.booth,
    }));
    if (live) {
      // Ripple → notify all candidates following this company (mock: broadcast).
      useNotificationStore.getState().push({
        userId: "broadcast:saved-candidates",
        type: "announcement",
        title: "A booth you follow is live",
        body: `${MOCK_COMPANIES.find((c) => c.id === get().activeCompanyId)?.name} just opened their booth.`,
      });
    }
  },

  addToShortlist: (candidateId, stage = "saved") =>
    get().shortlistCandidate(candidateId, stage),

  shortlistCandidate: (candidateId, stage = "saved", _jobId) => {
    if (get().shortlist.find((s) => s.candidateId === candidateId)) return;
    const companyId = get().activeCompanyId;
    set((s) => {
      const next = {
        ...s,
        shortlist: [
          ...s.shortlist,
          {
            id: `sl_${Date.now()}`,
            candidateId,
            companyId,
            stage,
            tags: [],
            recruiterNotes: "",
            movedAt: new Date().toISOString(),
          } as ShortlistEntry,
        ],
        // promote any matching lead to hot
        leads: s.leads.map((l) =>
          l.candidateId === candidateId
            ? ({ ...l, status: "qualified" } as Lead)
            : l,
        ),
      };
      return { ...next, analytics: recomputeAnalytics(next as EmployerState) };
    });
    useNotificationStore.getState().push({
      userId: `user_${candidateId}`,
      type: "shortlist",
      title: "You've been shortlisted!",
      body: `${MOCK_COMPANIES.find((c) => c.id === companyId)?.name} added you to their shortlist.`,
      actionUrl: "/candidate/applications",
    });
  },

  moveShortlistStage: (entryId, stage) =>
    set((s) => ({
      shortlist: s.shortlist.map((e) =>
        e.id === entryId
          ? { ...e, stage, movedAt: new Date().toISOString() }
          : e,
      ),
    })),

  rateLead: (leadId, rating) =>
    set((s) => ({
      leads: s.leads.map((l) =>
        l.id === leadId ? { ...l, internalRating: rating } : l,
      ),
    })),

  setLeadStatus: (leadId, status) =>
    set((s) => ({
      leads: s.leads.map((l) => (l.id === leadId ? { ...l, status } : l)),
    })),

  setLeadNotes: (leadId, recruiterNotes) =>
    set((s) => ({
      leads: s.leads.map((l) =>
        l.id === leadId ? { ...l, recruiterNotes } : l,
      ),
    })),

  receiveCVDrop: (candidateId, _boothId, coverNote) => {
    const companyId = get().activeCompanyId;
    const lead: Lead = {
      id: `lead_${Date.now()}`,
      candidateId,
      companyId,
      source: "booth-drop",
      status: "new",
      internalRating: 3,
      recruiterNotes: coverNote ?? "",
      createdAt: new Date().toISOString(),
    };
    set((s) => {
      const next = { ...s, leads: [lead, ...s.leads] };
      return { ...next, analytics: recomputeAnalytics(next as EmployerState) };
    });
    // notify recruiters
    get().recruiters
      .filter((r) => r.companyId === companyId)
      .forEach((r) =>
        useNotificationStore.getState().push({
          userId: r.id,
          type: "cv-received",
          title: "New CV dropped at your booth",
          body: "A candidate just dropped their CV.",
        }),
      );
    return lead;
  },

  receiveInterestSignal: (candidateId, _jobId, _matchScore) => {
    const companyId = get().activeCompanyId;
    const lead: Lead = {
      id: `lead_${Date.now()}`,
      candidateId,
      companyId,
      source: "recruiter-invite",
      status: "qualified",
      internalRating: 4,
      recruiterNotes: "Express-interest signal",
      createdAt: new Date().toISOString(),
    };
    set((s) => {
      const next = { ...s, leads: [lead, ...s.leads] };
      return { ...next, analytics: recomputeAnalytics(next as EmployerState) };
    });
    useNotificationStore.getState().push({
      userId: `user_emp_${companyId}`,
      type: "cv-received",
      title: "Hot lead",
      body: "A candidate expressed strong interest in your role.",
    });
    return lead;
  },

  inviteToInterview: (candidateId, _jobId, slots, applicationId) => {
    const interview: Interview = {
      id: `iv_${Date.now()}`,
      applicationId: applicationId ?? `app_${candidateId}`,
      candidateId,
      companyId: get().activeCompanyId,
      type: "video",
      proposedSlots: slots,
      status: "proposed",
    };
    set((s) => {
      const next = {
        ...s,
        interviewPipeline: [...s.interviewPipeline, interview],
      };
      return { ...next, analytics: recomputeAnalytics(next as EmployerState) };
    });
    useNotificationStore.getState().push({
      userId: `user_${candidateId}`,
      type: "interview",
      title: "You've been invited to an interview",
      body: "Choose a time slot to confirm. Slots expire in 48h.",
      actionUrl: "/candidate/applications",
    });
    return interview;
  },

  markInterviewOutcome: (interviewId, outcome) => {
    const iv = get().interviewPipeline.find((i) => i.id === interviewId);
    if (!iv) return;
    set((s) => ({
      interviewPipeline: s.interviewPipeline.map((i) =>
        i.id === interviewId
          ? {
              ...i,
              outcome: outcome === "offer" ? "offer" : outcome === "rejected" ? "reject" : "hold",
            }
          : i,
      ),
    }));
    if (outcome === "offer") {
      const offer: Offer = {
        id: `off_${Date.now()}`,
        interviewId,
        candidateId: iv.candidateId,
        companyId: iv.companyId,
        role: "Offered Role",
        expiryDate: new Date(Date.now() + 7 * 24 * 3600_000).toISOString(),
        status: "pending",
      };
      set((s) => {
        const next = { ...s, offers: [...s.offers, offer] };
        return {
          ...next,
          analytics: recomputeAnalytics(next as EmployerState),
        };
      });
      useNotificationStore.getState().push({
        userId: `user_${iv.candidateId}`,
        type: "offer",
        title: "You received an offer 🎉",
        body: "Open it to review terms and respond before the deadline.",
        actionUrl: "/candidate/applications",
      });
    } else if (outcome === "rejected") {
      useNotificationStore.getState().push({
        userId: `user_${iv.candidateId}`,
        type: "interview",
        title: "Interview update",
        body: "Thanks for your time — we won't be moving forward.",
      });
    }
  },

  moveToPipelineReview: (meetingId) =>
    set((s) =>
      s.reviewQueue.includes(meetingId)
        ? s
        : { reviewQueue: [meetingId, ...s.reviewQueue] },
    ),

  confirmInterview: (interviewId, slot) => {
    const iv = get().interviewPipeline.find((i) => i.id === interviewId);
    if (!iv) return;
    set((s) => ({
      interviewPipeline: s.interviewPipeline.map((i) =>
        i.id === interviewId
          ? { ...i, status: "scheduled", confirmedSlot: slot }
          : i,
      ),
    }));
    useNotificationStore.getState().push({
      userId: `user_emp_${iv.companyId}`,
      type: "interview",
      title: "Interview confirmed",
      body: `Candidate accepted slot ${new Date(slot).toLocaleString()}.`,
    });
  },

  cancelInterview: (interviewId, reason) => {
    const iv = get().interviewPipeline.find((i) => i.id === interviewId);
    if (!iv) return;
    set((s) => ({
      interviewPipeline: s.interviewPipeline.map((i) =>
        i.id === interviewId
          ? { ...i, status: "cancelled", notes: reason }
          : i,
      ),
    }));
    useNotificationStore.getState().push({
      userId: `user_emp_${iv.companyId}`,
      type: "interview",
      title: "Interview declined",
      body: reason ?? "Candidate declined the interview invitation.",
    });
  },

  respondToOffer: (offerId, action, message) => {
    const off = get().offers.find((o) => o.id === offerId);
    if (!off) return;
    const status = action === "accept" ? "accepted" : "declined";
    set((s) => ({
      offers: s.offers.map((o) => (o.id === offerId ? { ...o, status } : o)),
    }));
    useNotificationStore.getState().push({
      userId: `user_emp_${off.companyId}`,
      type: "offer",
      title: action === "accept" ? "Offer accepted 🎉" : "Offer declined",
      body: message ?? (action === "accept" ? "Candidate accepted your offer." : "Candidate declined your offer."),
    });
  },

  setConnectionStatus: (connectionId, status) => {
    set((s) => ({
      connections: s.connections.map((c) =>
        c.id === connectionId
          ? { ...c, status, messagingEnabled: status === "accepted" }
          : c,
      ),
    }));
  },

  requestConnection: (candidateId, recruiterId) => {
    const existing = get().connections.find(
      (c) => c.candidateId === candidateId && c.companyId === get().activeCompanyId,
    );
    if (existing) return existing;
    const conn: Connection = {
      id: `conn_${Date.now()}`,
      candidateId,
      companyId: get().activeCompanyId,
      recruiterId,
      source: "recruiter-outreach",
      status: "pending",
      messagingEnabled: false,
      interactionHistory: [{ type: "request", at: new Date().toISOString() }],
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ connections: [...s.connections, conn] }));
    useNotificationStore.getState().push({
      userId: `user_${candidateId}`,
      type: "saved",
      title: "A company wants to connect",
      body: "Open Connections to accept or decline.",
      actionUrl: "/candidate/connections",
    });
    return conn;
  },

  sendMessage: (connectionId, body, senderId) => {
    const msg: Message = {
      id: `msg_${Date.now()}`,
      connectionId,
      senderId: senderId ?? `user_emp_${get().activeCompanyId}`,
      body,
      sentAt: new Date().toISOString(),
    };
    set((s) => ({ messages: [...s.messages, msg] }));
    return msg;
  },
}));

export const ALL_JOBS = MOCK_JOBS;
export const ALL_COMPANIES = MOCK_COMPANIES;
export const ALL_BOOTHS = MOCK_BOOTHS;
export const ALL_RECRUITERS = MOCK_RECRUITERS;
