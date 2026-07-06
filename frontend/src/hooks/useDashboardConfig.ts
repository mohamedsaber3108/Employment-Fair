import { useEventStore, useActiveEvent } from "@/stores/useEventStore";
import { useAuthStore } from "@/stores/useAuthStore";
import { useCandidateStore } from "@/stores/useCandidateStore";
import type { EventStatus, UserRole } from "@/types";

export type LifecyclePhase = "pre-fair" | "fair-day" | "post-fair";

export interface PriorityAction {
  label: string;
  to: string;
}

export interface DashboardConfig {
  status: EventStatus;
  phase: LifecyclePhase;
  role: UserRole;
  showSections: string[];
  heroCopy: string;
  priorityAction: PriorityAction | null;
  emptyStateCopy: string;
  // Legacy convenience flags (kept for existing dashboard code)
  showProfileCompletion: boolean;
  showLiveBanner: boolean;
  showTodaysMeetings: boolean;
  showOpenBoothsNow: boolean;
  showLiveSessions: boolean;
  showFairHub: boolean;
  showRecap: boolean;
  showInterviewPipelineUrgent: boolean;
  showCountdown: boolean;
  primaryCTA: PriorityAction | null;
}

function phaseFor(status: EventStatus): LifecyclePhase {
  if (status === "live") return "fair-day";
  if (status === "ended" || status === "archived") return "post-fair";
  return "pre-fair";
}

interface BuildArgs {
  role: UserRole;
  status: EventStatus;
  eventId: string;
  daysUntil: number;
  profileScore: number;
  nextMeetingMinutes: number | null;
  pendingInterviews: number;
}

function build(args: BuildArgs): DashboardConfig {
  const { role, status, eventId, daysUntil, profileScore, nextMeetingMinutes, pendingInterviews } =
    args;
  const phase = phaseFor(status);

  if (phase === "pre-fair") {
    const priority: PriorityAction =
      profileScore < 70
        ? { label: "Complete your profile", to: "/candidate/profile" }
        : { label: "Book your first meeting", to: "/candidate/meetings" };
    return {
      status,
      phase,
      role,
      showSections: [
        "profileCompletion",
        "aiMatches",
        "sessionBooking",
        "countdown",
        "prepareHub",
      ],
      heroCopy:
        daysUntil > 0
          ? `Fair opens in ${daysUntil} day${daysUntil === 1 ? "" : "s"} — here's how to prepare`
          : "Fair opens soon — here's how to prepare",
      priorityAction: role === "candidate" ? priority : null,
      emptyStateCopy: "Your dashboard will fill up as you complete your profile and explore matches.",
      showProfileCompletion: true,
      showLiveBanner: false,
      showTodaysMeetings: false,
      showOpenBoothsNow: false,
      showLiveSessions: false,
      showFairHub: false,
      showRecap: false,
      showInterviewPipelineUrgent: false,
      showCountdown: true,
      primaryCTA: priority,
    };
  }

  if (phase === "fair-day") {
    const priority: PriorityAction =
      nextMeetingMinutes !== null
        ? {
            label: `Your next meeting is in ${nextMeetingMinutes} minute${nextMeetingMinutes === 1 ? "" : "s"}`,
            to: "/candidate/meetings",
          }
        : { label: "Enter the Fair Hub", to: `/fair/${eventId}/expo` };
    return {
      status,
      phase,
      role,
      showSections: [
        "liveBanner",
        "todayMeetings",
        "openBooths",
        "liveSessions",
        "leaderboard",
      ],
      heroCopy: "You're at the fair — here's what's happening now",
      priorityAction: priority,
      emptyStateCopy: "No live activity for you yet — drop into the expo to start interacting.",
      showProfileCompletion: false,
      showLiveBanner: true,
      showTodaysMeetings: true,
      showOpenBoothsNow: true,
      showLiveSessions: true,
      showFairHub: true,
      showRecap: false,
      showInterviewPipelineUrgent: false,
      showCountdown: false,
      primaryCTA: priority,
    };
  }

  // post-fair
  const priority: PriorityAction = pendingInterviews
    ? { label: "Respond to interview invitations", to: "/candidate/interviews" }
    : { label: "View Post-Fair Summary", to: "/candidate/post-fair" };
  return {
    status,
    phase,
    role,
    showSections: [
      "fairRecap",
      "interviewPipeline",
      "followUpList",
      "nextFairPreview",
    ],
    heroCopy: "The fair has ended — here's what needs your attention",
    priorityAction: priority,
    emptyStateCopy: "Nothing pending. We'll notify you when the next fair opens.",
    showProfileCompletion: false,
    showLiveBanner: false,
    showTodaysMeetings: false,
    showOpenBoothsNow: false,
    showLiveSessions: false,
    showFairHub: false,
    showRecap: true,
    showInterviewPipelineUrgent: pendingInterviews > 0,
    showCountdown: false,
    primaryCTA: priority,
  };
}

/**
 * Lifecycle-aware dashboard configuration.
 * Pass overrides for fully-computed control; defaults read from stores.
 */
export function useDashboardConfig(
  roleArg?: UserRole,
  statusArg?: EventStatus,
): DashboardConfig {
  const event = useActiveEvent();
  const currentUser = useAuthStore((s) => s.currentUser);
  const profileScore = useCandidateStore((s) => s.profile.profileScore);
  const meetings = useCandidateStore((s) => s.meetings);
  const applications = useCandidateStore((s) => s.applications);

  const role = roleArg ?? currentUser?.role ?? "candidate";
  const status = statusArg ?? event.status;
  const daysUntil = useEventStore.getState().daysUntilFair();

  // Next upcoming confirmed meeting → minutes from now
  const now = Date.now();
  const next = meetings
    .filter((m) => m.status === "confirmed" && new Date(m.slot).getTime() > now)
    .sort((a, b) => +new Date(a.slot) - +new Date(b.slot))[0];
  const nextMeetingMinutes = next
    ? Math.max(0, Math.round((+new Date(next.slot) - now) / 60000))
    : null;

  const pendingInterviews = applications.filter(
    (a) => a.status === "interview" || a.status === "shortlisted",
  ).length;

  return build({
    role,
    status,
    eventId: event.id,
    daysUntil,
    profileScore,
    nextMeetingMinutes,
    pendingInterviews,
  });
}
