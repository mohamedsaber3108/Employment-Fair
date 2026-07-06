// Implement Fair Spring 2026 — full event program.
// Separate from MOCK_SESSIONS (which feeds the legacy /sessions surface).

export type AgendaSessionType =
  | "ceremony"
  | "keynote"
  | "panel"
  | "workshop"
  | "networking"
  | "speed-networking"
  | "expo"
  | "closing";

export interface AgendaSession {
  id: string;
  time: string;
  zone: string;
  type: AgendaSessionType;
  title: string;
  description: string;
  speakers?: string[];
  capacity: number | null;
  requiresTicket: boolean;
  isAllDay?: boolean;
  sponsor?: string | null;
}

export interface AgendaDay {
  day: number;
  date: string;
  label: string;
  color: string;
  sessions: AgendaSession[];
}

export const IMPLEMENT_FAIR_AGENDA: {
  event: string;
  venue: string;
  days: AgendaDay[];
} = {
  event: "Implement Fair · Spring Edition 2026",
  venue: "Cairo International Convention Centre (CICC)",
  days: [
    {
      day: 1,
      date: "Saturday, March 15, 2026",
      label: "Day 1",
      color: "#0a3836",
      sessions: [
        {
          id: "s-001",
          time: "09:00 – 09:45",
          zone: "Main Auditorium",
          type: "ceremony",
          title: "Opening Ceremony",
          description:
            "Welcome address from the Implement Fair organizing team, official ribbon-cutting, and keynote on the Egyptian graduate employment landscape.",
          speakers: ["H.E. Representative from Ministry of Higher Education (TBC)", "Implement Fair Chairman"],
          capacity: 800,
          requiresTicket: false,
        },
        {
          id: "s-002",
          time: "10:00 – 18:00",
          zone: "Hall A–D",
          type: "expo",
          title: "Exhibition Floor Open",
          description: "All 142 company booths open. Smart Queue active. Hall Map live.",
          capacity: null,
          requiresTicket: false,
          isAllDay: true,
        },
        {
          id: "s-003",
          time: "10:30 – 11:15",
          zone: "Studio 1 · Workshop",
          type: "workshop",
          title: "CV Clinic: Get Reviewed Live",
          description:
            "Submit your CV at the door. HR professionals review and give live feedback in 5-minute slots.",
          capacity: 40,
          requiresTicket: true,
          sponsor: null,
        },
        {
          id: "s-004",
          time: "11:30 – 12:30",
          zone: "Main Auditorium",
          type: "keynote",
          title: "The Future of Work in Egypt",
          description:
            "Panel of 4 chief people officers from leading Egyptian companies discuss remote work adoption, salary benchmarks, and what they look for in graduates in 2026.",
          speakers: [
            "CPO · Fawry",
            "CHRO · Vodafone Egypt",
            "VP People · Khazna",
            "Head of Talent · Infinity",
          ],
          capacity: 800,
          requiresTicket: false,
        },
        {
          id: "s-005",
          time: "12:30 – 13:30",
          zone: "Networking Lounge",
          type: "networking",
          title: "Lunch Break & Open Networking",
          description: "Networking lounge tables open. Grab lunch and keep the conversations going.",
          capacity: 300,
          requiresTicket: false,
        },
        {
          id: "s-006",
          time: "13:30 – 14:30",
          zone: "Studio 2 · Workshop",
          type: "workshop",
          title: "How to Ace the Technical Interview",
          description:
            "Workshop for engineering and CS students. Live problem-solving, structured format tips, and Q&A with senior engineers.",
          capacity: 60,
          requiresTicket: true,
        },
        {
          id: "s-007",
          time: "14:00 – 17:00",
          zone: "Networking Lounge",
          type: "speed-networking",
          title: "Speed Introductions · Afternoon Round",
          description:
            "3 rounds of 7-minute structured introductions. Engineering, Finance, and Business tracks running simultaneously.",
          capacity: 120,
          requiresTicket: true,
        },
        {
          id: "s-008",
          time: "15:00 – 16:00",
          zone: "Main Auditorium",
          type: "panel",
          title: "From Campus to Career — Real Stories",
          description:
            "4 graduates share how they landed their first role at an Egyptian company. Q&A open to all attendees.",
          speakers: [
            "Graduate · Banque du Caire",
            "Graduate · Tahaluf Digital",
            "Graduate · EFG Hermes",
            "Graduate · IDH",
          ],
          capacity: 800,
          requiresTicket: false,
        },
        {
          id: "s-009",
          time: "16:30 – 17:00",
          zone: "Hall A–D",
          type: "closing",
          title: "Day 1 Wrap & Announcements",
          description:
            "Top recruiters share highlights from Day 1. Tomorrow's schedule confirmed. Points leaderboard snapshot.",
          capacity: null,
          requiresTicket: false,
        },
      ],
    },
    {
      day: 2,
      date: "Sunday, March 16, 2026",
      label: "Day 2",
      color: "#0d4f4c",
      sessions: [
        {
          id: "s-010",
          time: "09:30 – 10:00",
          zone: "Main Auditorium",
          type: "keynote",
          title: "Skills-First Hiring: What Egyptian Employers Actually Want",
          description:
            "Opening keynote for Day 2 from a leading HR thought leader. Evidence-based look at what matters most in the 2026 Egyptian job market.",
          speakers: ["CEO · Rabeh HR Tech"],
          capacity: 800,
          requiresTicket: false,
        },
        {
          id: "s-011",
          time: "10:00 – 18:00",
          zone: "Hall A–D",
          type: "expo",
          title: "Exhibition Floor Open",
          description:
            "All booths open. Final day — queues may be longer for top companies. Plan with Smart Queue.",
          capacity: null,
          requiresTicket: false,
          isAllDay: true,
        },
        {
          id: "s-012",
          time: "10:30 – 11:30",
          zone: "Studio 1 · Workshop",
          type: "workshop",
          title: "Negotiate Your First Salary",
          description: "Practical workshop with real salary data. Know your number and how to ask for it.",
          capacity: 50,
          requiresTicket: true,
        },
        {
          id: "s-013",
          time: "11:30 – 12:30",
          zone: "Studio 2 · Workshop",
          type: "workshop",
          title: "Build a Portfolio in 30 Days",
          description: "For CS, design, and marketing students. Exactly what to build and where to show it.",
          capacity: 50,
          requiresTicket: true,
        },
        {
          id: "s-014",
          time: "12:00 – 13:00",
          zone: "Networking Lounge",
          type: "networking",
          title: "Lunch & Recruiter Tables",
          description: "HR professionals from 15 companies join open tables. No structure — just conversation.",
          capacity: 300,
          requiresTicket: false,
        },
        {
          id: "s-015",
          time: "13:30 – 14:30",
          zone: "Main Auditorium",
          type: "panel",
          title: "Startups vs Corporates: Which is Right for You?",
          description:
            "Founders from Egyptian startups and senior leaders from corporates debate the real trade-offs. Audience Q&A runs the second half.",
          speakers: ["Founder · Klickit", "VP · CIB", "CEO · Koinz", "Director · Oracle Egypt"],
          capacity: 800,
          requiresTicket: false,
        },
        {
          id: "s-016",
          time: "14:30 – 16:30",
          zone: "Networking Lounge",
          type: "speed-networking",
          title: "Final Speed Networking Round",
          description: "Last chance to make connections before the fair closes. All sectors mixed.",
          capacity: 120,
          requiresTicket: true,
        },
        {
          id: "s-017",
          time: "16:30 – 17:00",
          zone: "Main Auditorium",
          type: "ceremony",
          title: "Closing Ceremony & Leaderboard Awards",
          description:
            "Top candidates by fair activity recognized. Announcements on follow-up timeline. Official close of Implement Fair Spring 2026.",
          capacity: 800,
          requiresTicket: false,
        },
      ],
    },
  ],
};

export const SESSION_TYPE_META: Record<
  AgendaSessionType,
  { label: string; dot: string; chipBg: string; chipText: string; border: string }
> = {
  ceremony: { label: "Ceremony", dot: "#c4a44a", chipBg: "#fbf3dc", chipText: "#7a5d10", border: "#c4a44a" },
  keynote: { label: "Keynote", dot: "#0a3836", chipBg: "#e6edec", chipText: "#0a3836", border: "#0a3836" },
  panel: { label: "Panel", dot: "#0d4f4c", chipBg: "#e3ecea", chipText: "#0d4f4c", border: "#0d4f4c" },
  workshop: { label: "Workshop", dot: "#1a8a6e", chipBg: "#dff3ec", chipText: "#0d5b48", border: "#1a8a6e" },
  networking: { label: "Networking", dot: "#becfcf", chipBg: "#eef3f3", chipText: "#2c4a48", border: "#becfcf" },
  "speed-networking": {
    label: "Speed Networking",
    dot: "#becfcf",
    chipBg: "#eef3f3",
    chipText: "#2c4a48",
    border: "#becfcf",
  },
  expo: { label: "Expo Floor", dot: "#ececec", chipBg: "#f2f2f2", chipText: "#525252", border: "#d4d4d4" },
  closing: { label: "Closing", dot: "#c4a44a", chipBg: "#fbf3dc", chipText: "#7a5d10", border: "#c4a44a" },
};

export const FEATURED_AGENDA_IDS = ["s-004", "s-007", "s-010", "s-015"];

export function getFeaturedSessions(): Array<AgendaSession & { dayLabel: string }> {
  const flat = IMPLEMENT_FAIR_AGENDA.days.flatMap((d) =>
    d.sessions.map((s) => ({ ...s, dayLabel: d.label })),
  );
  return FEATURED_AGENDA_IDS.map((id) => flat.find((s) => s.id === id)).filter(
    (s): s is AgendaSession & { dayLabel: string } => Boolean(s),
  );
}
