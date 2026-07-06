import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Send, Sparkles, Users, X, Clock } from "lucide-react";
import { MOCK_CANDIDATES } from "@/data/candidates";
import { MOCK_COMPANIES } from "@/data/companies";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useUIStore } from "@/stores/useUIStore";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { UsamButton } from "@/components/usam/UsamButton";

export const Route = createFileRoute("/fair/$eventId/lounge")({
  head: () => ({ meta: [{ title: "Networking Lounge — USAM" }] }),
  component: LoungePage,
});

function LoungePage() {
  const [filter, setFilter] = useState<"all" | "students" | "recruiters">("all");
  const [speedOpen, setSpeedOpen] = useState(false);

  const grid = useMemo(() => {
    return MOCK_CANDIDATES.slice(0, 30);
  }, []);

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-6 space-y-8">
      {/* Section 1: Speed Networking */}
      <section className="rounded-2xl border border-usam-primary/30 bg-gradient-to-br from-usam-accent-soft/40 to-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <UsamBadge variant="primary"><Sparkles size={12} /> Live</UsamBadge>
            <h2 className="mt-2 font-display text-xl font-semibold">Speed networking is open</h2>
            <p className="text-sm text-muted-foreground">
              5 rounds · 5 minutes each · meet up to 5 new people
            </p>
          </div>
          <UsamButton variant="primary" onClick={() => setSpeedOpen(true)}>Join speed networking</UsamButton>
        </div>
      </section>

      {/* Section 2: Fair networking grid */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold">Attendees exploring the fair right now</h2>
            <p className="text-sm text-muted-foreground">Click anyone to view their profile and send a connect.</p>
          </div>
          <div className="flex gap-1.5">
            {(["all", "students", "recruiters"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize ${
                  filter === f ? "bg-usam-primary text-white" : "border border-border"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8">
          {grid.map((c) => (
            <PersonChip key={c.id} candidate={c} />
          ))}
        </div>
      </section>

      {/* Section 3: Company-hosted rooms */}
      <section>
        <h2 className="font-display text-lg font-semibold">Company-hosted discussion rooms</h2>
        <p className="text-sm text-muted-foreground">Join a 30-minute group conversation hosted by a company team.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {MOCK_COMPANIES.slice(0, 6).map((c, i) => (
            <article key={c.id} className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-usam-accent-soft text-xl">
                  {c.logoUrl}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.industry}</p>
                </div>
              </div>
              <p className="mt-3 font-display text-sm font-semibold">
                {["30-min Product Team Q&A", "Engineering culture roundtable", "Internship program AMA", "Designing for the GCC", "Data team office hours", "Career paths panel"][i]}
              </p>
              <div className="mt-2 inline-flex items-center gap-2 text-xs text-muted-foreground">
                <Users size={12} /> {6 + i * 3} attending
              </div>
              <UsamButton variant="primary" size="sm" className="mt-3 w-full">Join room</UsamButton>
            </article>
          ))}
        </div>
      </section>

      <SpeedNetworking open={speedOpen} onClose={() => setSpeedOpen(false)} />
    </div>
  );
}

function PersonChip({ candidate }: { candidate: (typeof MOCK_CANDIDATES)[number] }) {
  const [open, setOpen] = useState(false);
  const addToast = useUIStore((s) => s.addToast);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="group flex w-full flex-col items-center gap-1 rounded-xl border border-transparent p-2 transition hover:border-border hover:bg-card"
      >
        <UsamAvatar name={candidate.name} size="md" showOnline />
        <span className="line-clamp-1 text-[11px] text-foreground/80 group-hover:text-foreground">
          {candidate.name.split(" ")[0]}
        </span>
      </button>
      {open && (
        <div className="absolute left-1/2 z-20 mt-2 w-56 -translate-x-1/2 rounded-xl border border-border bg-card p-3 text-left shadow-usam-md">
          <p className="text-sm font-medium">{candidate.name}</p>
          <p className="text-xs text-muted-foreground">{candidate.major} · {candidate.university}</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {candidate.skills.slice(0, 3).map((s) => <UsamBadge key={s} variant="neutral">{s}</UsamBadge>)}
          </div>
          <UsamButton
            size="sm"
            variant="primary"
            className="mt-3 w-full"
            onClick={() => { addToast({ title: "Connection request sent", variant: "success" }); setOpen(false); }}
          >
            Connect
          </UsamButton>
        </div>
      )}
    </div>
  );
}

// ─────────── Speed Networking Modal ───────────

type Step = "prefs" | "waiting" | "match" | "chat" | "decision" | "summary";

function SpeedNetworking({ open, onClose }: { open: boolean; onClose: () => void }) {
  const profile = useCandidateStore((s) => s.profile);
  const earnPoints = useCandidateStore((s) => s.earnPoints);
  const addToast = useUIStore((s) => s.addToast);
  const [step, setStep] = useState<Step>("prefs");
  const [round, setRound] = useState(1);
  const [accepted, setAccepted] = useState(0);
  const [wantToMeet, setWantToMeet] = useState<"companies" | "students" | "both">("both");
  const [matched, setMatched] = useState<(typeof MOCK_CANDIDATES)[number] | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [chat, setChat] = useState<Array<{ side: "me" | "them"; text: string }>>([]);
  const [draft, setDraft] = useState("");

  // step: waiting → match (3s)
  useEffect(() => {
    if (!open || step !== "waiting") return;
    const t = setTimeout(() => {
      const candidate = MOCK_CANDIDATES.filter((c) => c.id !== profile.id)[
        Math.floor(Math.random() * (MOCK_CANDIDATES.length - 1))
      ];
      setMatched(candidate);
      setStep("match");
    }, 2500);
    return () => clearTimeout(t);
  }, [open, step, profile.id]);

  // match → chat after 2s
  useEffect(() => {
    if (step !== "match") return;
    const t = setTimeout(() => {
      setStep("chat");
      setSecondsLeft(300);
      setChat([
        { side: "them", text: `Hi ${profile.name.split(" ")[0]}! Nice to meet you.` },
        { side: "them", text: "Where are you at in your studies?" },
      ]);
    }, 1800);
    return () => clearTimeout(t);
  }, [step, profile.name]);

  // chat countdown
  useEffect(() => {
    if (step !== "chat") return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) { clearInterval(id); setStep("decision"); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [step]);

  const reset = () => {
    setStep("prefs"); setRound(1); setAccepted(0); setMatched(null); setChat([]);
  };

  const close = () => { reset(); onClose(); };

  if (!open) return null;

  const shared = matched
    ? matched.skills.filter((s) => profile.skills.map((x) => x.toLowerCase()).includes(s.toLowerCase()))
    : [];

  return (
    <AnimatePresence>
      <motion.div
        key="ov"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-usam-bg-darkest/85 backdrop-blur"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="relative w-full max-w-2xl rounded-3xl border border-white/10 bg-card p-6 text-foreground shadow-2xl"
        >
          <button onClick={close} className="absolute right-4 top-4 text-muted-foreground hover:text-foreground" aria-label="Close">
            <X size={16} />
          </button>
          <div className="mb-4 flex items-center justify-between text-xs">
            <UsamBadge variant="primary">Round {round} of 5</UsamBadge>
            <span className="text-muted-foreground">Accepted connections: {accepted}</span>
          </div>

          {step === "prefs" && (
            <div className="text-center">
              <h2 className="font-display text-2xl font-semibold">Who do you want to meet?</h2>
              <p className="mt-1 text-sm text-muted-foreground">We'll match you across 5 quick rounds.</p>
              <div className="mt-5 flex justify-center gap-2">
                {(["companies", "students", "both"] as const).map((o) => (
                  <button
                    key={o}
                    onClick={() => setWantToMeet(o)}
                    className={`rounded-full px-4 py-2 text-sm capitalize ${
                      wantToMeet === o ? "bg-usam-primary text-white" : "border border-border"
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
              <UsamButton variant="primary" className="mt-6" onClick={() => setStep("waiting")}>
                Find my first match
              </UsamButton>
            </div>
          )}

          {step === "waiting" && (
            <div className="flex flex-col items-center gap-4 py-10">
              <motion.div
                className="flex h-20 w-20 items-center justify-center rounded-full bg-usam-primary text-white"
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ repeat: Infinity, duration: 1.4 }}
              >
                <Sparkles size={28} />
              </motion.div>
              <p className="font-display text-lg font-semibold">Finding your match...</p>
              <p className="text-sm text-muted-foreground">Round {round} · {wantToMeet}</p>
            </div>
          )}

          {step === "match" && matched && (
            <div className="text-center">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">You're matched with</p>
              <div className="mt-4 flex flex-col items-center gap-2">
                <UsamAvatar name={matched.name} size="xl" />
                <p className="font-display text-xl font-semibold">{matched.name}</p>
                <p className="text-sm text-muted-foreground">{matched.major} · {matched.university}</p>
              </div>
              {shared.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs text-muted-foreground">Shared interests</p>
                  <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                    {shared.slice(0, 5).map((s) => <UsamBadge key={s} variant="accent">{s}</UsamBadge>)}
                  </div>
                </div>
              )}
              <p className="mt-4 text-xs text-muted-foreground">Chat starting in a moment...</p>
            </div>
          )}

          {step === "chat" && matched && (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UsamAvatar name={matched.name} size="sm" />
                  <p className="text-sm font-medium">{matched.name}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-usam-accent-soft px-3 py-1 text-xs text-usam-primary">
                  <Clock size={12} /> {String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:
                  {String(secondsLeft % 60).padStart(2, "0")}
                </span>
              </div>
              <div className="h-60 space-y-2 overflow-y-auto rounded-xl border border-border bg-muted/30 p-3">
                {chat.map((m, i) => (
                  <div key={i} className={m.side === "me" ? "flex justify-end" : "flex justify-start"}>
                    <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${m.side === "me" ? "bg-usam-primary text-white" : "bg-card border border-border"}`}>
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>
              <form
                className="mt-2 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!draft.trim()) return;
                  setChat((c) => [...c, { side: "me", text: draft.trim() }]);
                  setDraft("");
                }}
              >
                <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Reply..." className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm" />
                <UsamButton type="submit" leftIcon={Send} variant="primary" size="sm">Send</UsamButton>
              </form>
            </div>
          )}

          {step === "decision" && matched && (
            <div className="text-center">
              <h2 className="font-display text-xl font-semibold">Continue this connection?</h2>
              <p className="mt-1 text-sm text-muted-foreground">You can always reach out later via messages.</p>
              <div className="mt-5 flex justify-center gap-2">
                <UsamButton
                  variant="primary"
                  onClick={() => {
                    earnPoints("connectionMade");
                    setAccepted((a) => a + 1);
                    addToast({ title: "+15 USAM points", body: `Connected with ${matched.name}`, variant: "success" });
                    if (round >= 5) setStep("summary");
                    else { setRound((r) => r + 1); setStep("waiting"); }
                  }}
                >
                  Accept connection
                </UsamButton>
                <UsamButton
                  variant="ghost"
                  onClick={() => {
                    if (round >= 5) setStep("summary");
                    else { setRound((r) => r + 1); setStep("waiting"); }
                  }}
                >
                  Skip
                </UsamButton>
              </div>
            </div>
          )}

          {step === "summary" && (
            <div className="text-center">
              <h2 className="font-display text-2xl font-semibold">Round complete</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                You made <strong>{accepted}</strong> new connection{accepted === 1 ? "" : "s"} across 5 rounds.
              </p>
              <UsamButton variant="primary" className="mt-5" onClick={close}>Back to lounge</UsamButton>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
