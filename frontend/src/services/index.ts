/**
 * Service layer — V3 Master Build § Phase 0.
 * All async returns Promise<T> so a future backend swap is a per-file change.
 */
import {
  MOCK_EVENTS,
  DEFAULT_EVENT_ID,
} from "@/data/events";
import {
  MOCK_COMPANIES,
  MOCK_BOOTHS,
  MOCK_JOBS,
  MOCK_RECRUITERS,
} from "@/data/companies";
import { MOCK_CANDIDATES } from "@/data/candidates";
import { MOCK_SESSIONS } from "@/data/sessions";
import type {
  Event,
  Company,
  Booth,
  Job,
  Recruiter,
  CandidateProfile,
  Session,
} from "@/types";

const wait = <T,>(value: T, ms = 80): Promise<T> =>
  new Promise((r) => setTimeout(() => r(value), ms));

// ----- events -----
export const eventService = {
  list: () => wait<Event[]>(MOCK_EVENTS),
  get: (id: string) =>
    wait<Event | undefined>(MOCK_EVENTS.find((e) => e.id === id)),
  default: () => wait<Event>(MOCK_EVENTS.find((e) => e.id === DEFAULT_EVENT_ID)!),
};

// ----- companies / booths / jobs -----
export const employerService = {
  listCompanies: () => wait<Company[]>(MOCK_COMPANIES),
  getCompany: (id: string) =>
    wait<Company | undefined>(MOCK_COMPANIES.find((c) => c.id === id)),
  listBooths: () => wait<Booth[]>(MOCK_BOOTHS),
  getBooth: (id: string) =>
    wait<Booth | undefined>(MOCK_BOOTHS.find((b) => b.id === id)),
  listJobs: (companyId?: string) =>
    wait<Job[]>(companyId ? MOCK_JOBS.filter((j) => j.companyId === companyId) : MOCK_JOBS),
  getJob: (id: string) => wait<Job | undefined>(MOCK_JOBS.find((j) => j.id === id)),
  listRecruiters: (companyId?: string) =>
    wait<Recruiter[]>(
      companyId ? MOCK_RECRUITERS.filter((r) => r.companyId === companyId) : MOCK_RECRUITERS,
    ),
};

// ----- candidates -----
export const candidateService = {
  list: () => wait<CandidateProfile[]>(MOCK_CANDIDATES),
  get: (id: string) =>
    wait<CandidateProfile | undefined>(MOCK_CANDIDATES.find((c) => c.id === id)),
  getByUsername: (username: string) =>
    wait<CandidateProfile | undefined>(
      MOCK_CANDIDATES.find((c) => c.username === username),
    ),
};

// ----- sessions -----
export const sessionService = {
  list: (eventId?: string) =>
    wait<Session[]>(
      eventId ? MOCK_SESSIONS.filter((s) => s.eventId === eventId) : MOCK_SESSIONS,
    ),
};
