import type { Session } from "@/types";
import { DEFAULT_EVENT_ID } from "./events";

const todayAt = (h: number, m = 0) => {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

const SPEAKERS = [
  { name: "Dr. Maha Al-Rashid", title: "VP Engineering, Tahaluf Digital" },
  { name: "Yousef Mansour", title: "Founder, Sary" },
  { name: "Reem Al-Saleh", title: "Head of People, Aramco Digital" },
  { name: "Karim Hosny", title: "VP Product, Careem" },
  { name: "Dr. Sami Al-Otaibi", title: "AI Lead, STC Pay" },
];

const SESSION_TYPES: Session["type"][] = ["keynote", "workshop", "panel", "fireside"];

export const MOCK_SESSIONS: Session[] = Array.from({ length: 15 }, (_, i) => {
  const startHour = 9 + (i % 8);
  const isLive = i === 2;
  const isEnded = i < 2;
  return {
    id: `sess_${i + 1}`,
    eventId: DEFAULT_EVENT_ID,
    title:
      [
        "Breaking Into Tech from Day Zero",
        "How AI Is Reshaping Hiring in MENA",
        "Live: From Intern to Senior Engineer in 4 Years",
        "Designing for the Arab User",
        "The Future of Fintech in the GCC",
        "Negotiating Your First Offer",
        "Remote Work in the GCC: Reality Check",
        "Building Your Portfolio in 30 Days",
        "Women in Tech Leadership",
        "Founders Panel: Lessons from 0 to 100",
        "Product Management 101",
        "Data Engineering at Scale",
        "Workshop: Resume Clinic",
        "Workshop: Live Coding Interview",
        "Closing Keynote: The Decade Ahead",
      ][i] ?? `Session ${i + 1}`,
    description:
      "A practical, candid session with leaders from the region's top employers.",
    speaker: SPEAKERS[i % SPEAKERS.length],
    type: SESSION_TYPES[i % 4],
    startAt: todayAt(startHour, (i % 2) * 30),
    endAt: todayAt(startHour + 1, (i % 2) * 30),
    room: `Stage ${(i % 3) + 1}`,
    capacity: 200,
    registered: 50 + i * 12,
    status: isEnded ? "ended" : isLive ? "live" : "upcoming",
    recordingUrl: isEnded ? "https://example.com/recording" : undefined,
  };
});
