import type {
  Application,
  Connection,
  Meeting,
  Notification,
  Lead,
  ShortlistEntry,
  Interview,
} from "@/types";
import { DEFAULT_EVENT_ID } from "./events";

const iso = (offsetHours: number) =>
  new Date(Date.now() + offsetHours * 3600_000).toISOString();

export const MOCK_APPLICATIONS: Application[] = [
  {
    id: "app_1",
    candidateId: "cand_1",
    jobId: "co_tahaluf_job1",
    companyId: "co_tahaluf",
    source: "job-board",
    status: "shortlisted",
    coverNote: "I built a similar production system in my final-year project.",
    timeline: [
      { status: "submitted", at: iso(-72) },
      { status: "viewed", at: iso(-60) },
      { status: "shortlisted", at: iso(-12) },
    ],
    createdAt: iso(-72),
  },
  {
    id: "app_2",
    candidateId: "cand_1",
    jobId: "co_careem_job2",
    companyId: "co_careem",
    source: "booth-drop",
    status: "viewed",
    timeline: [
      { status: "submitted", at: iso(-24) },
      { status: "viewed", at: iso(-6) },
    ],
    createdAt: iso(-24),
  },
  {
    id: "app_3",
    candidateId: "cand_1",
    jobId: "co_stc_job1",
    companyId: "co_stc",
    source: "fair-meeting",
    status: "interview",
    timeline: [
      { status: "submitted", at: iso(-48) },
      { status: "shortlisted", at: iso(-30) },
      { status: "interview", at: iso(-2) },
    ],
    createdAt: iso(-48),
  },
];

export const MOCK_MEETINGS: Meeting[] = [
  {
    id: "mtg_1",
    candidateId: "cand_1",
    companyId: "co_tahaluf",
    recruiterId: "co_tahaluf_rec1",
    eventId: DEFAULT_EVENT_ID,
    slot: iso(1.5),
    durationMinutes: 20,
    status: "confirmed",
  },
  {
    id: "mtg_2",
    candidateId: "cand_1",
    companyId: "co_stc",
    recruiterId: "co_stc_rec1",
    eventId: DEFAULT_EVENT_ID,
    slot: iso(-3),
    durationMinutes: 20,
    status: "completed",
    rating: 4,
    ratingComment: "Great conversation, looking forward to the next step.",
  },
];

export const MOCK_CONNECTIONS: Connection[] = [
  {
    id: "conn_1",
    candidateId: "cand_1",
    companyId: "co_tahaluf",
    recruiterId: "co_tahaluf_rec1",
    source: "meeting",
    status: "accepted",
    messagingEnabled: true,
    interactionHistory: [{ type: "meeting", at: iso(-3) }],
    createdAt: iso(-3),
  },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "n_1",
    userId: "user_cand_1",
    type: "meeting-reminder",
    title: "Meeting in 1 hour",
    body: "Your meeting with Tahaluf Digital starts in 60 minutes.",
    read: false,
    actionUrl: "/candidate/meetings",
    triggeredAt: iso(-0.1),
  },
  {
    id: "n_2",
    userId: "user_cand_1",
    type: "shortlist",
    title: "Tahaluf Digital shortlisted you",
    body: "You've been added to their shortlist for Software Engineer.",
    read: false,
    actionUrl: "/candidate/applications",
    triggeredAt: iso(-12),
  },
  {
    id: "n_3",
    userId: "user_cand_1",
    type: "fair-reminder",
    title: "The fair is live now!",
    body: "Doors are open. Browse booths, drop your CV, attend sessions.",
    read: true,
    actionUrl: `/fair/${DEFAULT_EVENT_ID}/expo`,
    triggeredAt: iso(-24),
  },
];

export const MOCK_LEADS: Lead[] = [
  {
    id: "lead_1",
    candidateId: "cand_1",
    companyId: "co_tahaluf",
    source: "booth-drop",
    status: "qualified",
    internalRating: 5,
    recruiterNotes: "Strong React skills, available immediately.",
    createdAt: iso(-12),
  },
  {
    id: "lead_2",
    candidateId: "cand_2",
    companyId: "co_tahaluf",
    source: "job-board",
    status: "new",
    internalRating: 3,
    recruiterNotes: "",
    createdAt: iso(-2),
  },
];

export const MOCK_SHORTLIST: ShortlistEntry[] = [
  {
    id: "sl_1",
    candidateId: "cand_1",
    companyId: "co_tahaluf",
    stage: "interview",
    tags: ["React", "Top 10%"],
    recruiterNotes: "Schedule technical interview this week.",
    movedAt: iso(-6),
  },
  {
    id: "sl_2",
    candidateId: "cand_3",
    companyId: "co_tahaluf",
    stage: "screened",
    tags: ["Data"],
    recruiterNotes: "Strong Python, follow up.",
    movedAt: iso(-18),
  },
];

export const MOCK_INTERVIEWS: Interview[] = [
  {
    id: "iv_1",
    applicationId: "app_3",
    candidateId: "cand_1",
    companyId: "co_stc",
    type: "video",
    proposedSlots: [iso(24), iso(48), iso(72)],
    confirmedSlot: iso(48),
    status: "scheduled",
  },
];
