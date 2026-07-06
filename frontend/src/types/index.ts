/**
 * USAM Implement Fair — complete TypeScript data model.
 * Source: V3 Master Build Doc § Phase 1.
 */

// ============================================================
// CORE
// ============================================================
export type UserRole = "candidate" | "employer" | "organizer";
export type EventStatus = "draft" | "published" | "live" | "ended" | "archived";
export type CompanyTier = "basic" | "featured" | "premium" | "platinum";
export type RecruiterRole = "admin" | "recruiter" | "viewer";

export interface User {
  id: string;
  email: string;
  role: UserRole;
  profileId: string; // -> CandidateProfile.id | Company.id | OrganizerProfile.id
  avatarUrl?: string;
  displayName: string;
}

export interface Event {
  id: string;
  title: string;
  status: EventStatus;
  startDate: string; // ISO
  endDate: string;
  location: string;
  description: string;
  stats: {
    registered: number;
    checkedIn: number;
    companies: number;
    sessions: number;
    activeNow?: number;
  };
  branding: {
    cover: string;
    accentColor?: string;
  };
}

// ============================================================
// CANDIDATE
// ============================================================
export type JobType = "full-time" | "part-time" | "internship" | "contract";
export type WorkStyle = "onsite" | "hybrid" | "remote";

export interface PrivacySettings {
  publicProfile: boolean;
  allowEmployerView: boolean;
  blockedCompanyIds: string[];
  showUniversity: boolean;
  showGraduationYear: boolean;
  showSkills: boolean;
  showCareerGoals: boolean;
  allowAIUsage: boolean;
}

export interface CandidateProfile {
  id: string;
  userId: string;
  name: string;
  username: string;
  avatarUrl?: string;
  university: string;
  major: string;
  graduationYear: number;
  bio?: string;
  skills: string[];
  careerGoals: string[];
  cvFileName?: string;
  cvStrengthScore?: number;
  linkedinUrl?: string;
  preferences: {
    jobTypes: JobType[];
    workStyle: WorkStyle[];
    locations: string[];
    industries: string[];
  };
  profileScore: number; // 0–100, computed
  usamPoints: number;
  badges: string[]; // Achievement ids
  fairHistory: string[]; // Event ids
  privacy: PrivacySettings;
  createdAt: string;
}

export type ApplicationStatus =
  | "submitted"
  | "viewed"
  | "shortlisted"
  | "interview"
  | "offer"
  | "rejected"
  | "withdrawn";

export type ApplicationSource =
  | "job-board"
  | "booth-drop"
  | "fair-meeting"
  | "recruiter-invite";

export interface Application {
  id: string;
  candidateId: string;
  jobId: string;
  companyId: string;
  source: ApplicationSource;
  status: ApplicationStatus;
  coverNote?: string;
  timeline: Array<{ status: ApplicationStatus; at: string; note?: string }>;
  createdAt: string;
}

export type InterviewType = "phone" | "video" | "onsite" | "panel";
export type InterviewStatus =
  | "proposed"
  | "scheduled"
  | "completed"
  | "cancelled"
  | "no-show";
export type InterviewOutcome = "advance" | "hold" | "reject" | "offer";

export interface Interview {
  id: string;
  applicationId: string;
  candidateId: string;
  companyId: string;
  type: InterviewType;
  proposedSlots: string[]; // ISO
  confirmedSlot?: string;
  status: InterviewStatus;
  outcome?: InterviewOutcome;
  notes?: string;
}

export type ConnectionStatus = "pending" | "accepted" | "declined" | "blocked";
export type ConnectionSource =
  | "saved-company"
  | "meeting"
  | "cv-drop"
  | "booth-chat"
  | "speed-networking"
  | "recruiter-outreach";

export interface Connection {
  id: string;
  candidateId: string;
  companyId: string;
  recruiterId?: string;
  source: ConnectionSource;
  status: ConnectionStatus;
  messagingEnabled: boolean;
  interactionHistory: Array<{ type: string; at: string }>;
  createdAt: string;
}

export interface GamePoint {
  id: string;
  candidateId: string;
  action: string;
  points: number;
  awardedAt: string;
}

export interface Achievement {
  id: string;
  label: string;
  description: string;
  icon: string;
  condition: string;
  earnedAt?: string;
}

export interface SpeedNetworkingMatch {
  id: string;
  sessionId: string;
  candidateId: string;
  partnerId: string;
  partnerType: "candidate" | "recruiter";
  round: number;
  outcome: "connected" | "skipped" | "pending";
  startedAt: string;
}

// ============================================================
// EMPLOYER
// ============================================================
export interface CompanyCulture {
  workStyle: WorkStyle;
  values: string[];
  teamSize: number;
  nationalities: number;
  locations: string[];
  growthStat: string;
  benefits: string[];
  testimonials: Array<{
    name: string;
    role: string;
    quote: string;
    avatarUrl?: string;
  }>;
  usamAlumniCount: number;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  size: string;
  tier: CompanyTier;
  logoUrl: string;
  coverUrl?: string;
  website?: string;
  description: string;
  hq: string;
  founded: number;
  boothId: string;
  culture: CompanyCulture;
}

export interface Job {
  id: string;
  companyId: string;
  title: string;
  type: JobType;
  workStyle: WorkStyle;
  location: string;
  salaryRange?: string;
  experienceLevel: "entry" | "mid" | "senior";
  description: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  postedAt: string;
  applicationsCount: number;
}

export interface BoothStats {
  visitorsTotal: number;
  visitorsToday: number;
  cvsReceived: number;
  meetingsBooked: number;
  activeNow: number;
}

export interface Booth {
  id: string;
  companyId: string;
  status: "setup" | "ready" | "live" | "closed";
  bannerUrl?: string;
  videoUrl?: string;
  description: string;
  openRoleIds: string[];
  recruiterIds: string[];
  chatHours: { open: string; close: string };
  stats: BoothStats;
  saved?: boolean; // candidate-derived; convenience
}

export interface Recruiter {
  id: string;
  companyId: string;
  name: string;
  title: string;
  role: RecruiterRole;
  avatarUrl?: string;
  assignedJobCategories: string[];
  isOnline: boolean;
}

export type LeadStatus = "new" | "contacted" | "qualified" | "passed";

export interface Lead {
  id: string;
  candidateId: string;
  companyId: string;
  source: ApplicationSource;
  status: LeadStatus;
  internalRating: 1 | 2 | 3 | 4 | 5;
  recruiterNotes: string;
  createdAt: string;
}

export type ShortlistStage =
  | "saved"
  | "contacted"
  | "screened"
  | "interview"
  | "offer";

export interface ShortlistEntry {
  id: string;
  candidateId: string;
  companyId: string;
  stage: ShortlistStage;
  tags: string[];
  recruiterNotes: string;
  movedAt: string;
}

// ============================================================
// EVENTS (sessions / meetings / check-in)
// ============================================================
export type SessionType = "keynote" | "workshop" | "panel" | "fireside";
export type SessionStatus = "upcoming" | "live" | "ended";

export interface Session {
  id: string;
  eventId: string;
  title: string;
  description: string;
  speaker: { name: string; title: string; avatarUrl?: string };
  type: SessionType;
  startAt: string;
  endAt: string;
  room: string;
  capacity: number;
  registered: number;
  status: SessionStatus;
  recordingUrl?: string;
}

export type MeetingStatus =
  | "requested"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no-show";

export interface Meeting {
  id: string;
  candidateId: string;
  companyId: string;
  recruiterId: string;
  eventId: string;
  slot: string; // ISO datetime
  durationMinutes: number;
  status: MeetingStatus;
  notes?: string;
  rating?: 1 | 2 | 3 | 4 | 5;
  ratingComment?: string;
}

export interface CheckIn {
  id: string;
  userId: string;
  eventId: string;
  method: "qr" | "manual" | "walkin";
  timestamp: string;
  badgeTier: "candidate" | "vip" | "recruiter" | "speaker";
}

// ============================================================
// NOTIFICATIONS / MESSAGES / OFFERS
// ============================================================
export type NotificationType =
  | "fair-reminder"
  | "meeting-reminder"
  | "meeting-result"
  | "shortlist"
  | "interview"
  | "offer"
  | "saved"
  | "cv-received"
  | "announcement"
  | "gamification";

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  actionUrl?: string;
  triggeredAt: string;
}

export interface Message {
  id: string;
  connectionId: string;
  senderId: string;
  body: string;
  attachmentUrl?: string;
  sentAt: string;
  readAt?: string;
}

export type OfferStatus = "pending" | "accepted" | "declined" | "expired";

export interface Offer {
  id: string;
  interviewId: string;
  candidateId: string;
  companyId: string;
  role: string;
  salaryRange?: string;
  startDate?: string;
  expiryDate: string;
  status: OfferStatus;
}

// ============================================================
// MATCHING
// ============================================================
export interface MatchBreakdown {
  score: number; // 0–100
  skillsOverlap: { matched: string[]; missing: string[] };
  goalsAlignment: number; // 0–100
  preferencesAlignment: number; // 0–100
  reasons: string[];
}

// ============================================================
// FEATURE GATES
// ============================================================
export type FeatureName =
  | "booth.edit"
  | "booth.live_view"
  | "meeting.book"
  | "meeting.attend"
  | "cv.drop"
  | "session.watch.live"
  | "session.watch.replay"
  | "checkin.qr"
  | "connections.message"
  | "interview.pipeline"
  | "fair_hub.access"
  | "prepare_hub.access"
  | "post_fair.access"
  | "analytics.view"
  | "gamification.earn"
  | "speed_networking";
