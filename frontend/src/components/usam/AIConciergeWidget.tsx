import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { GraduationCap, Minimize2, Send, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useEventStore } from "@/stores/useEventStore";
import { useTopCompanyMatches, useTopJobMatches } from "@/hooks/useAIMatch";
import { MOCK_SESSIONS } from "@/data/sessions";
import { getNextScoreAction } from "@/utils/profileScoring";

type Sender = "bot" | "user";
interface CardLink { label: string; to: string }
interface Msg {
  id: string;
  from: Sender;
  text: string;
  links?: CardLink[];
  cards?: Array<{ title: string; subtitle: string; to: string }>;
}

const QUICK_PROMPTS = [
  "Show me top matching positions",
  "Which companies match me?",
  "Recommended sessions",
  "How do I book a meeting?",
];

export function AIConciergeWidget() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const onCandidateRoute = path.startsWith("/candidate") || path.startsWith("/fair");
  const profile = useCandidateStore((s) => s.profile);
  const event = useEventStore((s) => s.currentEvent());
  const jobMatches = useTopJobMatches(3);
  const companyMatches = useTopCompanyMatches(3);
  const apps = useCandidateStore((s) => s.applications);
  const meetings = useCandidateStore((s) => s.meetings);

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!onCandidateRoute) {
      setOpen(false);
      setMessages([]);
    }
  }, [onCandidateRoute]);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([
        {
          id: "greet",
          from: "bot",
          text: `Hello ${profile.name.split(" ")[0]}. I can help you find positions, companies, and sessions at ${event.title}. What are you looking for?`,
        },
      ]);
    }
  }, [open, messages.length, profile.name, event.title]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  if (!onCandidateRoute) return null;

  const buildReply = (q: string): Msg => {
    const id = `b_${Date.now()}`;
    if (/position|job|role|work/.test(q)) {
      return {
        id, from: "bot",
        text: "Here are your top 3 matching positions right now:",
        cards: jobMatches.map((m) => ({
          title: `${m.job.title} · ${m.match.score}%`,
          subtitle: `${m.company.name} · ${m.job.location}`,
          to: "/candidate/matches",
        })),
        links: [{ label: "See all matches", to: "/candidate/matches" }],
      };
    }
    if (/company|employer|booth/.test(q)) {
      return {
        id, from: "bot",
        text: "These companies look like a strong fit for you:",
        cards: companyMatches.map((m) => ({
          title: `${m.company.name} · ${m.match.score}%`,
          subtitle: m.company.industry,
          to: "/candidate/discover/companies",
        })),
        links: [{ label: "Browse all companies", to: "/candidate/discover/companies" }],
      };
    }
    if (/session|workshop|talk|learn/.test(q)) {
      const recs = MOCK_SESSIONS.slice(0, 3);
      return {
        id, from: "bot",
        text: "Recommended sessions based on your goals:",
        cards: recs.map((s) => ({
          title: s.title,
          subtitle: `${s.type} · ${new Date(s.startAt).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" })}`,
          to: "/candidate/agenda",
        })),
      };
    }
    if (/meeting|book|schedule|recruiter/.test(q)) {
      return {
        id, from: "bot",
        text: "To book a meeting, open any company booth and pick an available slot from their recruiter calendar. Confirmed meetings show up under My Meetings.",
        links: [
          { label: "Browse companies", to: "/candidate/discover/companies" },
          { label: "My meetings", to: "/candidate/meetings" },
        ],
      };
    }
    if (/profile|cv|score|match/.test(q)) {
      const next = getNextScoreAction(profile);
      return {
        id, from: "bot",
        text: `Your profile is ${profile.profileScore}% complete. ${next ? `Next best step: ${next.action} (+${next.pointsGained} points)` : "Great work — your profile is in excellent shape."}`,
        links: [{ label: "Edit profile", to: "/candidate/profile" }],
      };
    }
    if (/fair|map|where|location/.test(q)) {
      return {
        id, from: "bot",
        text: `${event.title} runs ${new Date(event.startDate).toLocaleDateString()} – ${new Date(event.endDate).toLocaleDateString()}. The Fair Hub has the live map, schedule, and your QR check-in.`,
        links: [{ label: "Open Fair Hub", to: "/candidate" }],
      };
    }
    if (/interview|offer|application/.test(q)) {
      const submitted = apps.filter((a) => a.status === "submitted").length;
      const interviewing = apps.filter((a) => a.status === "interview").length;
      return {
        id, from: "bot",
        text: `You have ${submitted} submitted application${submitted === 1 ? "" : "s"}, ${interviewing} at the interview stage, and ${meetings.length} meeting${meetings.length === 1 ? "" : "s"} on the calendar.`,
        links: [{ label: "View applications", to: "/candidate/applications" }],
      };
    }
    return {
      id, from: "bot",
      text: "I can help with positions, companies, sessions, meetings, your profile, the fair map, or interview status. Pick one:",
    };
  };

  const reply = (raw: string) => {
    setMessages((m) => [...m, { id: `u_${Date.now()}`, from: "user", text: raw }]);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, buildReply(raw.toLowerCase())]);
    }, 800);
  };

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            key="launcher"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            onClick={() => setOpen(true)}
            className="usam-orbit fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 rounded-full bg-usam-primary px-5 py-3 text-white shadow-usam-md hover:bg-usam-primary-hover"
          >
            <GraduationCap size={18} />
            <span className="text-sm font-medium">Ask USAM</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 24 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="fixed bottom-6 right-6 z-50 flex h-[560px] w-[380px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-usam-lg"
          >
            <header className="flex items-center justify-between border-b border-border bg-usam-primary px-4 py-3 text-white">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
                  <GraduationCap size={16} />
                </span>
                <div>
                  <p className="text-sm font-semibold">USAM Assistant</p>
                  <p className="text-[10px] opacity-80">Fair concierge</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => setOpen(false)} className="rounded p-1 hover:bg-white/10" aria-label="Minimize">
                  <Minimize2 size={14} />
                </button>
                <button onClick={() => setOpen(false)} className="rounded p-1 hover:bg-white/10" aria-label="Close">
                  <X size={14} />
                </button>
              </div>
            </header>

            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((m) => (
                <Bubble key={m.id} msg={m} onClose={() => setOpen(false)} />
              ))}

              {messages.length === 1 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {QUICK_PROMPTS.map((p) => (
                    <button
                      key={p}
                      onClick={() => reply(p)}
                      className="rounded-full border border-border bg-background px-3 py-1.5 text-xs text-foreground hover:border-usam-primary hover:text-usam-primary"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}

              {typing && (
                <div className="flex items-center gap-1.5 py-2 pl-1">
                  <Dot delay={0} /><Dot delay={150} /><Dot delay={300} />
                </div>
              )}
            </div>

            <form
              className="border-t border-border p-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!input.trim()) return;
                reply(input.trim());
                setInput("");
              }}
            >
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything about the fair..."
                  className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-usam-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-usam-primary text-white hover:bg-usam-primary-hover"
                  aria-label="Send"
                >
                  <Send size={14} />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Bubble({ msg, onClose }: { msg: Msg; onClose: () => void }) {
  const mine = msg.from === "user";
  return (
    <div className={mine ? "flex justify-end" : "flex justify-start"}>
      <div className={mine ? "max-w-[85%]" : "max-w-[90%]"}>
        <div
          className={
            mine
              ? "rounded-2xl rounded-br-md bg-usam-primary px-3 py-2 text-sm text-white"
              : "rounded-2xl rounded-bl-md bg-muted px-3 py-2 text-sm text-foreground"
          }
        >
          {msg.text}
        </div>
        {msg.cards && (
          <div className="mt-2 space-y-1.5">
            {msg.cards.map((c, i) => (
              <Link
                key={i}
                to={c.to}
                onClick={onClose}
                className="block rounded-lg border border-border bg-background px-3 py-2 text-xs hover:border-usam-primary hover:bg-usam-accent-soft"
              >
                <p className="font-semibold text-foreground">{c.title}</p>
                <p className="text-muted-foreground">{c.subtitle}</p>
              </Link>
            ))}
          </div>
        )}
        {msg.links && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {msg.links.map((l, i) => (
              <Link
                key={i}
                to={l.to}
                onClick={onClose}
                className="inline-flex items-center gap-1 rounded-full bg-usam-primary px-3 py-1 text-xs font-medium text-white hover:bg-usam-primary-hover"
              >
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Dot({ delay }: { delay: number }) {
  return (
    <motion.span
      className="inline-block h-1.5 w-1.5 rounded-full bg-usam-primary"
      animate={{ y: [0, -3, 0], opacity: [0.4, 1, 0.4] }}
      transition={{ duration: 0.8, repeat: Infinity, delay: delay / 1000 }}
    />
  );
}
