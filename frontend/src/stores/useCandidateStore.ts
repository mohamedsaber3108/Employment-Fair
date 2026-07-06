import { create } from "zustand";
import type {
  Application,
  ApplicationSource,
  CandidateProfile,
  Connection,
  Meeting,
  Notification,
} from "@/types";
import {
  MOCK_CANDIDATES,
  DEFAULT_CANDIDATE_ID,
} from "@/data/candidates";
import {
  MOCK_APPLICATIONS,
  MOCK_CONNECTIONS,
  MOCK_MEETINGS,
} from "@/data/interactions";
import { MOCK_COMPANIES } from "@/data/companies";
import { POINTS_TABLE } from "@/lib/points-table";
import { evaluateBadges } from "@/lib/badges";
import { calculateProfileScore } from "@/lib/profile-score";
import { useNotificationStore } from "./useNotificationStore";
import { useEventStore } from "./useEventStore";
import { useEmployerStore } from "./useEmployerStore";

/**
 * Candidate-side store with cross-store RIPPLE actions.
 * V3 Master Build § Phase 2 — every action documents its ripples.
 */
interface CandidateState {
  profile: CandidateProfile;
  savedJobs: string[];
  savedCompanies: string[];
  applications: Application[];
  meetings: Meeting[];
  connections: Connection[];
  boothVisits: string[];
  sessionsAttended: string[];
  prepareHubProgress: number;

  // ---- AI matching simulation ----
  matchVariance: number; // ±3 jitter applied to scores when refreshed
  matchRefreshKey: number; // bump to force re-memoization
  isComputingMatches: boolean;
  lastMatchRefresh: string | null;
  refreshMatches: () => Promise<void>;

  // ---- profile ----
  updateProfile: (patch: Partial<CandidateProfile>) => void;

  // ---- saves ----
  toggleSaveJob: (jobId: string) => void;
  toggleSaveCompany: (companyId: string) => void;
  /** Spec alias: add-only save with explicit ripple. */
  saveCompany: (companyId: string) => void;

  // ---- live actions (ripple) ----
  visitBooth: (boothId: string) => void;
  dropCV: (
    companyId: string,
    jobId: string,
    coverNote?: string,
    boothId?: string,
  ) => Application;
  applyToJob: (
    companyId: string,
    jobId: string,
    coverNote?: string,
  ) => Application;
  /** Generic application submitter with explicit source. */
  submitApplication: (
    jobId: string,
    companyId: string,
    source: ApplicationSource,
    coverNote?: string,
  ) => Application;
  withdrawApplication: (applicationId: string) => void;
  /** Express interest in a role → hot lead employer-side. */
  expressInterest: (companyId: string, jobId: string) => void;
  bookMeeting: (meeting: Omit<Meeting, "id" | "status">) => Meeting;
  completeMeeting: (meetingId: string) => void;
  rateMeeting: (
    meetingId: string,
    rating: 1 | 2 | 3 | 4 | 5,
    comment?: string,
  ) => void;
  attendSession: (sessionId: string) => void;
  setPrepareProgress: (n: number) => void;
  earnPoints: (action: keyof typeof POINTS_TABLE) => void;
  /** Pure-evaluation pass — usable from anywhere. */
  checkAndAwardBadges: () => void;

  // ---- post-fair conversion actions (Phase 9) ----
  respondToInterview: (
    interviewId: string,
    decision: "accept" | "decline",
    slotOrReason?: string,
  ) => void;
  respondToOffer: (
    offerId: string,
    decision: "accept" | "decline",
    message?: string,
  ) => void;
  respondToConnection: (
    connectionId: string,
    decision: "accept" | "decline" | "block",
  ) => void;
  sendCandidateMessage: (connectionId: string, body: string) => void;
}

function reEvaluateBadgesAndScore(
  state: CandidateState,
): Partial<CandidateState> {
  const profileScore = calculateProfileScore(state.profile);
  const badges = evaluateBadges({
    profile: { ...state.profile, profileScore },
    boothVisits: state.boothVisits.length,
    sessionsAttended: state.sessionsAttended.length,
    connectionsCount: state.connections.length,
    prepareHubProgress: state.prepareHubProgress,
  });
  // Celebration: fire gamification notification for any newly earned badge.
  const before = new Set(state.profile.badges);
  const newlyEarned = badges.filter((b) => !before.has(b));
  newlyEarned.forEach((badgeId) => {
    useNotificationStore.getState().push({
      userId: `user_${state.profile.id}`,
      type: "gamification",
      title: "Badge unlocked",
      body: `You earned the "${badgeId.replace(/_/g, " ")}" badge.`,
    });
  });
  return {
    profile: { ...state.profile, profileScore, badges },
  };
}

const initialProfile =
  MOCK_CANDIDATES.find((c) => c.id === DEFAULT_CANDIDATE_ID) ??
  MOCK_CANDIDATES[0];

const companyName = (id: string) =>
  MOCK_COMPANIES.find((c) => c.id === id)?.name ?? "Company";

export const useCandidateStore = create<CandidateState>((set, get) => ({
  profile: { ...initialProfile },
  savedJobs: [],
  savedCompanies: [],
  applications: MOCK_APPLICATIONS.filter(
    (a) => a.candidateId === initialProfile.id,
  ),
  meetings: MOCK_MEETINGS.filter((m) => m.candidateId === initialProfile.id),
  connections: MOCK_CONNECTIONS.filter(
    (c) => c.candidateId === initialProfile.id,
  ),
  boothVisits: [],
  sessionsAttended: [],
  prepareHubProgress: 0,
  matchVariance: 0,
  matchRefreshKey: 0,
  isComputingMatches: false,
  lastMatchRefresh: null,
  refreshMatches: async () => {
    set({ isComputingMatches: true });
    await new Promise((r) => setTimeout(r, 400));
    const variance = Math.round((Math.random() * 6 - 3) * 10) / 10;
    set((s) => ({
      isComputingMatches: false,
      matchVariance: variance,
      matchRefreshKey: s.matchRefreshKey + 1,
      lastMatchRefresh: new Date().toISOString(),
    }));
  },

  updateProfile: (patch) =>
    set((s) => {
      const next: CandidateState = {
        ...s,
        profile: { ...s.profile, ...patch },
      };
      return { ...next, ...reEvaluateBadgesAndScore(next) } as CandidateState;
    }),

  toggleSaveJob: (jobId) =>
    set((s) => ({
      savedJobs: s.savedJobs.includes(jobId)
        ? s.savedJobs.filter((j) => j !== jobId)
        : [...s.savedJobs, jobId],
    })),

  toggleSaveCompany: (companyId) => {
    const adding = !get().savedCompanies.includes(companyId);
    set((s) => ({
      savedCompanies: adding
        ? [...s.savedCompanies, companyId]
        : s.savedCompanies.filter((c) => c !== companyId),
    }));
    if (adding) {
      useNotificationStore.getState().push({
        userId: `user_emp_${companyId}`,
        type: "saved",
        title: "A candidate saved your company",
        body: `${get().profile.name} added you to their saved list.`,
      });
    }
  },

  saveCompany: (companyId) => {
    if (get().savedCompanies.includes(companyId)) return;
    get().toggleSaveCompany(companyId);
  },

  visitBooth: (boothId) =>
    set((s) => {
      if (s.boothVisits.includes(boothId)) return s;
      const next: CandidateState = {
        ...s,
        boothVisits: [...s.boothVisits, boothId],
        profile: {
          ...s.profile,
          usamPoints: s.profile.usamPoints + POINTS_TABLE.boothVisit,
        },
      };
      return { ...next, ...reEvaluateBadgesAndScore(next) } as CandidateState;
    }),

  dropCV: (companyId, jobId, coverNote, boothId) => {
    const app: Application = {
      id: `app_${Date.now()}`,
      candidateId: get().profile.id,
      jobId,
      companyId,
      source: "booth-drop",
      status: "submitted",
      coverNote,
      timeline: [{ status: "submitted", at: new Date().toISOString() }],
      createdAt: new Date().toISOString(),
    };
    set((s) => {
      const next: CandidateState = {
        ...s,
        applications: [...s.applications, app],
        profile: {
          ...s.profile,
          usamPoints: s.profile.usamPoints + POINTS_TABLE.cvDropped,
        },
      };
      return { ...next, ...reEvaluateBadgesAndScore(next) } as CandidateState;
    });
    // Ripple → employer pipeline + notifications
    useEmployerStore
      .getState()
      .receiveCVDrop(get().profile.id, boothId ?? `booth_${companyId}`, coverNote);
    useNotificationStore.getState().push({
      userId: `user_emp_${companyId}`,
      type: "cv-received",
      title: "New CV at your booth",
      body: `${get().profile.name} dropped their CV for this role.`,
    });
    const evtId = useEventStore.getState().activeEventId;
    useEventStore.getState().incrementBoothStat(evtId, "activeNow", 0);
    return app;
  },

  applyToJob: (companyId, jobId, coverNote) =>
    get().submitApplication(jobId, companyId, "job-board", coverNote),

  submitApplication: (jobId, companyId, source, coverNote) => {
    const app: Application = {
      id: `app_${Date.now()}`,
      candidateId: get().profile.id,
      jobId,
      companyId,
      source,
      status: "submitted",
      coverNote,
      timeline: [{ status: "submitted", at: new Date().toISOString() }],
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ applications: [...s.applications, app] }));
    useNotificationStore.getState().push({
      userId: `user_emp_${companyId}`,
      type: "cv-received",
      title: "New application received",
      body: `${get().profile.name} applied to one of your roles.`,
    });
    return app;
  },

  withdrawApplication: (applicationId) =>
    set((s) => ({
      applications: s.applications.map((a) =>
        a.id === applicationId
          ? {
              ...a,
              status: "withdrawn",
              timeline: [
                ...a.timeline,
                { status: "withdrawn", at: new Date().toISOString() },
              ],
            }
          : a,
      ),
    })),

  expressInterest: (companyId, jobId) => {
    useEmployerStore
      .getState()
      .receiveInterestSignal(get().profile.id, jobId, 85);
    useNotificationStore.getState().push({
      userId: `user_emp_${companyId}`,
      type: "cv-received",
      title: "Interest signal",
      body: `${get().profile.name} expressed strong interest in your role.`,
    });
    set((s) => {
      const next: CandidateState = {
        ...s,
        profile: {
          ...s.profile,
          usamPoints: s.profile.usamPoints + POINTS_TABLE.connectionMade,
        },
      };
      return { ...next, ...reEvaluateBadgesAndScore(next) } as CandidateState;
    });
  },

  bookMeeting: (m) => {
    const meeting: Meeting = {
      ...m,
      id: `mtg_${Date.now()}`,
      status: "confirmed",
    };
    const isFirst = get().meetings.length === 0;
    set((s) => {
      const next: CandidateState = {
        ...s,
        meetings: [...s.meetings, meeting],
        profile: {
          ...s.profile,
          usamPoints:
            s.profile.usamPoints +
            (isFirst
              ? POINTS_TABLE.firstMeetingBooked
              : POINTS_TABLE.meetingBooked),
        },
      };
      return { ...next, ...reEvaluateBadgesAndScore(next) } as CandidateState;
    });
    useNotificationStore.getState().scheduleReminder({
      userId: `user_${get().profile.id}`,
      type: "meeting-reminder",
      title: "Meeting in 1 hour",
      body: `Your meeting with ${companyName(meeting.companyId)} starts in 60 minutes.`,
      delayMs: Math.max(
        0,
        new Date(meeting.slot).getTime() - Date.now() - 3600_000,
      ),
    });
    return meeting;
  },

  completeMeeting: (meetingId) => {
    set((s) => ({
      meetings: s.meetings.map((m) =>
        m.id === meetingId ? { ...m, status: "completed" } : m,
      ),
    }));
    const m = get().meetings.find((x) => x.id === meetingId);
    if (!m) return;
    useNotificationStore.getState().push({
      userId: `user_${get().profile.id}`,
      type: "meeting-result",
      title: "Rate your meeting",
      body: "Help us improve your future matches.",
      actionUrl: "/candidate/meetings",
    });
    const exists = get().connections.some((c) => c.companyId === m.companyId);
    if (!exists) {
      set((s) => ({
        connections: [
          ...s.connections,
          {
            id: `conn_${Date.now()}`,
            candidateId: s.profile.id,
            companyId: m.companyId,
            recruiterId: m.recruiterId,
            source: "meeting",
            status: "pending",
            messagingEnabled: false,
            interactionHistory: [
              { type: "meeting", at: new Date().toISOString() },
            ],
            createdAt: new Date().toISOString(),
          },
        ],
      }));
    }
    // Ripple → employer pipeline review
    useEmployerStore.getState().moveToPipelineReview(meetingId);
    set((s) => {
      const next: CandidateState = {
        ...s,
        profile: {
          ...s.profile,
          usamPoints: s.profile.usamPoints + POINTS_TABLE.meetingCompleted,
        },
      };
      return { ...next, ...reEvaluateBadgesAndScore(next) } as CandidateState;
    });
  },

  rateMeeting: (meetingId, rating, comment) =>
    set((s) => ({
      meetings: s.meetings.map((m) =>
        m.id === meetingId ? { ...m, rating, ratingComment: comment } : m,
      ),
      profile: {
        ...s.profile,
        usamPoints: s.profile.usamPoints + POINTS_TABLE.meetingRated,
      },
    })),

  attendSession: (sessionId) =>
    set((s) => {
      if (s.sessionsAttended.includes(sessionId)) return s;
      const next: CandidateState = {
        ...s,
        sessionsAttended: [...s.sessionsAttended, sessionId],
        profile: {
          ...s.profile,
          usamPoints: s.profile.usamPoints + POINTS_TABLE.sessionAttended,
        },
      };
      return { ...next, ...reEvaluateBadgesAndScore(next) } as CandidateState;
    }),

  setPrepareProgress: (n) =>
    set((s) => {
      const next: CandidateState = {
        ...s,
        prepareHubProgress: Math.max(0, Math.min(100, n)),
      };
      return { ...next, ...reEvaluateBadgesAndScore(next) } as CandidateState;
    }),

  earnPoints: (action) =>
    set((s) => {
      const next: CandidateState = {
        ...s,
        profile: {
          ...s.profile,
          usamPoints: s.profile.usamPoints + POINTS_TABLE[action],
        },
      };
      return { ...next, ...reEvaluateBadgesAndScore(next) } as CandidateState;
    }),

  checkAndAwardBadges: () =>
    set((s) => ({ ...s, ...reEvaluateBadgesAndScore(s) }) as CandidateState),

  respondToInterview: (interviewId, decision, slotOrReason) => {
    const emp = useEmployerStore.getState();
    const iv = emp.interviewPipeline.find((i) => i.id === interviewId);
    if (!iv) return;
    if (decision === "accept" && slotOrReason) {
      emp.confirmInterview(interviewId, slotOrReason);
      // bump linked application status
      set((s) => ({
        applications: s.applications.map((a) =>
          a.id === iv.applicationId
            ? {
                ...a,
                status: "interview",
                timeline: [
                  ...a.timeline,
                  { status: "interview", at: new Date().toISOString(), note: "Interview confirmed" },
                ],
              }
            : a,
        ),
      }));
      useNotificationStore.getState().push({
        userId: `user_${get().profile.id}`,
        type: "interview",
        title: "Interview confirmed",
        body: `Your interview is locked in for ${new Date(slotOrReason).toLocaleString()}.`,
      });
    } else {
      emp.cancelInterview(interviewId, slotOrReason);
    }
  },

  respondToOffer: (offerId, decision, message) => {
    const emp = useEmployerStore.getState();
    const off = emp.offers.find((o) => o.id === offerId);
    emp.respondToOffer(offerId, decision, message);
    if (off && decision === "accept") {
      set((s) => {
        const next: CandidateState = {
          ...s,
          profile: {
            ...s.profile,
            usamPoints:
              s.profile.usamPoints + 100,
          },
        };
        return { ...next, ...reEvaluateBadgesAndScore(next) } as CandidateState;
      });
      useNotificationStore.getState().push({
        userId: `user_${get().profile.id}`,
        type: "offer",
        title: "Offer accepted 🎉",
        body: "Congratulations — your new chapter starts here.",
      });
    }
  },

  respondToConnection: (connectionId, decision) => {
    const status =
      decision === "accept" ? "accepted" : decision === "block" ? "blocked" : "declined";
    set((s) => ({
      connections: s.connections.map((c) =>
        c.id === connectionId
          ? { ...c, status, messagingEnabled: status === "accepted" }
          : c,
      ),
    }));
    useEmployerStore.getState().setConnectionStatus(connectionId, status);
  },

  sendCandidateMessage: (connectionId, body) => {
    useEmployerStore
      .getState()
      .sendMessage(connectionId, body, `user_${get().profile.id}`);
  },
}));

export type { Notification };
