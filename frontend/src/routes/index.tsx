import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Radio,
  X,
  Search,
  Sparkles,
  Users,
  MapPin,
  Link2,
  TrendingUp,
  Store,
  ScanLine,
  BarChart2,
  ArrowRight,
  Coffee,
  Check,
} from "lucide-react";

import { useCountUp } from "@/hooks/useCountUp";
import { useEventStore } from "@/stores/useEventStore";
import { MOCK_COMPANIES } from "@/data/companies";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { Footer } from "@/components/layout/Footer";
import { BrandPattern } from "@/components/motion/BrandPattern";
import { HeroBackground } from "@/components/motion/HeroBackground";
import { LandingAgendaSection } from "@/components/landing/LandingAgendaSection";
import { LandingFeaturesSection } from "@/components/landing/LandingFeaturesSection";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Implement Fair · Where Egyptian Talent Meets Opportunity" },
      {
        name: "description",
        content:
          "Implement Fair brings Egypt's top students face-to-face with 142 leading employers at the Cairo International Convention Centre — March 15–16, 2026.",
      },
      { property: "og:title", content: "Implement Fair · Cairo · March 15–16, 2026" },
      {
        property: "og:description",
        content:
          "Structured, intentional, and built to convert. Register free as a candidate or participate as an employer.",
      },
    ],
  }),
  component: Landing,
});

const EASE = [0.22, 1, 0.36, 1] as const;

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicNavbar />
      <main>
        <LiveBanner />
        <Hero />
        <StatsBar />
        <HowItWorks />
        <FairDetails />
        <FeaturedCompanies />
        <SmartQueueCallout />
        <AIConciergeCallout />
        <NetworkingLoungeCallout />
        <LandingFeaturesSection />
        <LandingAgendaSection />
        <ForEmployers />
        <Testimonials />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}

/* ============================================================
   LIVE BANNER
   ============================================================ */
function LiveBanner() {
  const event = useEventStore((s) => s.currentEvent());
  const [dismissed, setDismissed] = useState(false);
  if (event.status !== "live" || dismissed) return null;
  return (
    <div className="w-full bg-usam-primary text-white">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 py-2.5">
        <div className="flex items-center gap-3 text-sm">
          <span className="relative inline-flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-usam-error opacity-75" />
            <Radio className="relative h-2 w-2 text-usam-error" />
          </span>
          <span className="font-medium">
            {event.title} is happening now
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/fair/$eventId"
            params={{ eventId: event.id }}
            className="inline-flex items-center gap-1 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-usam-primary hover:bg-usam-light"
          >
            Enter the Fair <ArrowRight className="h-3 w-3" />
          </Link>
          <button
            onClick={() => setDismissed(true)}
            aria-label="Dismiss"
            className="rounded p-1 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   HERO
   ============================================================ */
function Hero() {
  return (
    <section className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-[#061f1e] text-white">
      <HeroBackground />
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-6 py-24 text-center">
        <motion.span
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="usam-section-label rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-white/90"
          style={{ color: "#becfcf" }}
        >
          Cairo International Convention Centre · March 15–16, 2026
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
          className="usam-page-title mt-6 text-white"
          style={{
            fontSize: "clamp(2.8rem, 5vw, 5rem)",
            letterSpacing: "-0.03em",
            lineHeight: 1.05,
          }}
        >
          Where Egyptian Talent
          <br />
          <span style={{ color: "#becfcf" }}>Meets Opportunity.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}
          className="mt-6 max-w-[560px] text-lg"
          style={{ color: "#becfcf", fontWeight: 400 }}
        >
          Implement Fair brings Egypt's top students face-to-face with 142
          leading employers — structured, intentional, and built to convert.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.3 }}
          className="mt-9 flex flex-col items-center gap-4 sm:flex-row"
        >
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-usam-primary shadow-usam-md transition hover:bg-usam-light"
          >
            Register as a Candidate <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10"
          >
            Participate as an Employer
          </Link>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.4 }}
          className="mt-4 text-xs"
          style={{ color: "#8ea8a7" }}
        >
          Free for students · Applications open until March 1
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.6 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs"
          style={{ color: "#becfcf" }}
        >
          <HeroStat n="3,200+" label="Registered" />
          <HeroDivider />
          <HeroStat n="142" label="Companies" />
          <HeroDivider />
          <HeroStat n="400+" label="Open Roles" />
          <HeroDivider />
          <HeroStat n="2" label="Days" />
        </motion.div>
      </div>

      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2"
      >
        <ChevronDown className="h-5 w-5" style={{ color: "#becfcf" }} />
      </motion.div>
    </section>
  );
}

function HeroStat({ n, label }: { n: string; label: string }) {
  return (
    <span className="inline-flex items-baseline gap-1.5">
      <span className="usam-stat-number text-white" style={{ fontSize: "1rem" }}>
        {n}
      </span>
      <span className="uppercase tracking-wider">{label}</span>
    </span>
  );
}
function HeroDivider() {
  return <span className="hidden h-3 w-px bg-white/20 sm:inline-block" />;
}

/* ============================================================
   STATS BAR
   ============================================================ */
function StatsBar() {
  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto w-full max-w-7xl px-6 py-16">
        <div className="grid grid-cols-2 gap-y-8 md:grid-cols-4 md:divide-x md:divide-border">
          <Counter n={3200} suffix="+" label="Candidates Registered" />
          <Counter n={142} label="Companies" />
          <Counter n={847} label="Positions" />
          <Counter n={18} label="Sessions" />
        </div>
        <p className="mt-10 text-center text-xs uppercase tracking-[0.16em] text-muted-foreground">
          Implement Fair Spring Edition 2026 · Cairo, Egypt
        </p>
      </div>
    </section>
  );
}

function Counter({ n, label, suffix = "" }: { n: number; label: string; suffix?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const v = useCountUp(inView ? n : 0, 1200);
  return (
    <div ref={ref} className="px-4 text-center">
      <div className="usam-stat-number text-4xl text-usam-primary md:text-5xl">
        {v.toLocaleString()}{suffix}
      </div>
      <div className="mt-2 text-xs uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
    </div>
  );
}

/* ============================================================
   HOW IT WORKS — alternating timeline
   ============================================================ */
const STEPS = [
  { icon: Search, label: "Discover", h: "Browse before you arrive", b: "Explore every company at the fair, their open roles, and who from their team will be there — before day one." },
  { icon: Sparkles, label: "Match", h: "AI finds your best fits", b: "Our system ranks every employer by how well they match your skills, major, and goals." },
  { icon: Users, label: "Queue", h: "One tap to join a booth queue", b: "No waiting in lines. Join a Smart Queue from anywhere in the venue and get called when it's your turn." },
  { icon: MapPin, label: "Attend", h: "Walk the floor, attend sessions", b: "Live hall map shows you where to go. Sessions run throughout the day — keynotes, workshops, and panels." },
  { icon: Link2, label: "Connect", h: "Build real relationships", b: "Networking tables, speed introductions, and direct messaging — not just CV drops." },
  { icon: TrendingUp, label: "Convert", h: "Track your pipeline", b: "Applications, interview invites, and offers — all tracked in one place after the fair ends." },
];

function HowItWorks() {
  return (
    <section className="bg-usam-bg-card">
      <div className="mx-auto w-full max-w-6xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="usam-section-label">The Journey</span>
          <h2 className="usam-page-title mt-3 text-4xl text-usam-primary md:text-5xl">
            From signup to offer — in 6 steps.
          </h2>
        </div>

        <div className="relative mt-20">
          {/* center timeline */}
          <span
            aria-hidden
            className="pointer-events-none absolute left-6 top-0 hidden h-full w-px bg-usam-border md:left-1/2 md:block"
          />
          <ol className="space-y-12 md:space-y-20">
            {STEPS.map((s, i) => (
              <TimelineStep key={s.label} step={s} index={i} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function TimelineStep({
  step,
  index,
}: {
  step: (typeof STEPS)[number];
  index: number;
}) {
  const Icon = step.icon;
  const right = index % 2 === 1;
  return (
    <li className="relative">
      <div className="grid items-center gap-6 md:grid-cols-2">
        {/* left column */}
        <div className={`md:pe-12 ${right ? "md:order-2 md:ps-12 md:pe-0" : ""}`}>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, ease: EASE }}
            className={`usam-card p-7 ${right ? "md:text-start" : "md:text-end"}`}
          >
            <span className="usam-section-label">
              Step {index + 1} · {step.label}
            </span>
            <h3 className="mt-2 font-display text-2xl font-semibold text-usam-primary">
              {step.h}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {step.b}
            </p>
          </motion.div>
        </div>
        {/* timeline node + spacer */}
        <div className={`hidden md:block ${right ? "md:order-1" : ""}`} aria-hidden />
      </div>

      <span
        aria-hidden
        className="absolute left-6 top-7 inline-flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border border-usam-border bg-white text-usam-primary shadow-usam-sm md:left-1/2"
      >
        <Icon className="h-5 w-5" />
      </span>
    </li>
  );
}

/* ============================================================
   FAIR DETAILS
   ============================================================ */
function FairDetails() {
  return (
    <section className="bg-background">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-6 py-24 md:grid-cols-2 md:items-center">
        <div>
          <span className="usam-section-label">The Event</span>
          <h2 className="usam-page-title mt-3 text-4xl text-usam-primary md:text-5xl">
            Implement Fair · Spring Edition 2026
          </h2>
          <dl className="mt-8 space-y-4 text-sm">
            <DetailRow k="Date" v="Saturday & Sunday, March 15–16, 2026" />
            <DetailRow k="Time" v="10:00 AM – 6:00 PM each day" />
            <DetailRow k="Location" v="Cairo International Convention Centre (CICC), Nasr City, Cairo" />
            <DetailRow k="Format" v="In-Person · Hybrid attendance available" />
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <KeyNum n="142" l="Companies" />
            <KeyNum n="2" l="Days" />
            <KeyNum n="18" l="Sessions" />
            <KeyNum n="400+" l="Roles" />
          </div>

          <Link
            to="/register"
            className="mt-10 inline-flex items-center gap-2 rounded-full bg-usam-primary px-6 py-3 text-sm font-semibold text-white shadow-usam-md hover:bg-usam-primary-hover"
          >
            Register Free <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <VenueCard />
      </div>
    </section>
  );
}
function DetailRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-border/60 pb-3 sm:flex-row sm:gap-6">
      <dt className="w-28 shrink-0 text-xs uppercase tracking-wider text-muted-foreground">{k}</dt>
      <dd className="text-foreground">{v}</dd>
    </div>
  );
}
function KeyNum({ n, l }: { n: string; l: string }) {
  return (
    <div>
      <div className="usam-stat-number text-2xl text-usam-primary">{n}</div>
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{l}</div>
    </div>
  );
}

function VenueCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: EASE }}
      className="relative overflow-hidden rounded-2xl bg-usam-primary p-8 text-white shadow-usam-lg"
    >
      <div className="absolute inset-0 opacity-30 usam-pattern-dark" aria-hidden />
      <div className="relative">
        <svg
          viewBox="0 0 320 160"
          className="h-32 w-full"
          fill="none"
          stroke="white"
          strokeWidth="1.5"
          strokeLinejoin="round"
          aria-hidden
        >
          {/* CICC stylized building */}
          <path d="M20 130 L20 90 L60 70 L60 130 Z" />
          <path d="M60 130 L60 60 L120 40 L180 60 L180 130 Z" opacity="0.9" />
          <path d="M180 130 L180 80 L240 60 L300 80 L300 130 Z" />
          <path d="M20 130 L300 130" strokeWidth="2" />
          <g opacity="0.7">
            <path d="M75 90 L75 125 M95 90 L95 125 M115 90 L115 125 M135 90 L135 125 M155 90 L155 125" />
            <path d="M200 95 L200 125 M220 95 L220 125 M240 95 L240 125 M260 95 L260 125 M280 95 L280 125" />
          </g>
          <circle cx="120" cy="40" r="3" fill="white" />
        </svg>

        <span className="usam-section-label mt-6 inline-block" style={{ color: "#becfcf" }}>
          Venue
        </span>
        <h3 className="mt-2 font-display text-2xl font-semibold">
          Cairo International Convention Centre
        </h3>
        <p className="mt-2 text-sm" style={{ color: "#becfcf" }}>
          Nasr City, Cairo · Hall A–D + Main Auditorium
        </p>
        <a
          href="https://maps.google.com/?q=Cairo+International+Convention+Centre"
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-white underline-offset-4 hover:underline"
        >
          <MapPin className="h-4 w-4" /> Get directions
        </a>
      </div>
    </motion.div>
  );
}

/* ============================================================
   FEATURED COMPANIES
   ============================================================ */
function FeaturedCompanies() {
  const companies = MOCK_COMPANIES.slice(0, 16);
  // pad to 16 if needed
  const cells = Array.from({ length: 16 }, (_, i) =>
    companies[i] ?? { id: `placeholder_${i}`, name: `Company ${i + 1}` },
  );
  return (
    <section className="border-y border-border bg-usam-bg-card">
      <div className="mx-auto w-full max-w-7xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="usam-section-label">Participants</span>
          <h2 className="usam-page-title mt-3 text-3xl text-usam-primary md:text-4xl">
            142 companies coming to Implement Fair
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            Including Egypt's top employers in tech, finance, healthcare,
            consulting, and more.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {cells.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{
                duration: 0.4,
                ease: EASE,
                delay: (i % 8) * 0.05,
              }}
              className={`flex aspect-[5/3] items-center justify-center rounded-xl border border-border bg-white px-3 ${
                i % 2 === 0 ? "" : "md:translate-y-2"
              }`}
            >
              <span className="font-display text-xl font-semibold text-usam-primary">
                {c.name.charAt(0)}
              </span>
              <span className="ms-2 truncate text-xs font-medium text-muted-foreground">
                {c.name}
              </span>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/companies"
            className="inline-flex items-center gap-1 text-sm font-semibold text-usam-primary hover:underline"
          >
            View All Companies <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   EDITORIAL CALLOUTS
   ============================================================ */
function Callout({
  bg,
  text,
  reverse,
  label,
  headline,
  body,
  cta,
  visual,
}: {
  bg: string;
  text: string;
  reverse?: boolean;
  label: string;
  headline: string;
  body: string;
  cta?: React.ReactNode;
  visual: React.ReactNode;
}) {
  return (
    <section style={{ background: bg, color: text }}>
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-6 py-24 md:grid-cols-2 md:items-center">
        <div className={reverse ? "md:order-2" : ""}>
          <span className="usam-section-label" style={{ color: text === "#ffffff" ? "#becfcf" : undefined }}>
            {label}
          </span>
          <h2
            className="usam-page-title mt-3 text-3xl md:text-4xl"
            style={{ color: text }}
          >
            {headline}
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed" style={{ opacity: 0.85 }}>
            {body}
          </p>
          {cta}
        </div>
        <div className={reverse ? "md:order-1" : ""}>{visual}</div>
      </div>
    </section>
  );
}

function SmartQueueCallout() {
  return (
    <Callout
      bg="#ffffff"
      text="#0d1f1e"
      label="Smart Queuing"
      headline="No lines. Just a queue you can join from anywhere."
      body="Implement Fair uses a Smart Queue system — join from the lounge, the hall, or the stage. You get called when the booth is ready for you."
      visual={<BoothDirectoryMock />}
    />
  );
}

function BoothDirectoryMock() {
  const rows = [
    { name: "Tahaluf Digital", queue: "Open · short queue", tone: "ok" },
    { name: "Nile Bank", queue: "Busy · ~15 min", tone: "warn" },
    { name: "El Sewedy Electric", queue: "In your queue", tone: "self" },
    { name: "Mansour Health", queue: "Ready — head over", tone: "ready" },
  ];
  return (
    <div className="usam-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-border bg-usam-bg-card px-5 py-3">
        <span className="usam-section-label">Booth Directory</span>
        <span className="text-[11px] text-muted-foreground">Day 1 · Hall A</span>
      </div>
      <ul className="divide-y divide-border">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center justify-between px-5 py-3.5">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-usam-light font-display text-sm font-semibold text-usam-primary">
                {r.name.charAt(0)}
              </span>
              <span className="text-sm font-medium text-foreground">{r.name}</span>
            </div>
            <QueueChip tone={r.tone as QueueTone} label={r.queue} />
          </li>
        ))}
      </ul>
    </div>
  );
}

type QueueTone = "ok" | "warn" | "self" | "ready";
function QueueChip({ tone, label }: { tone: QueueTone; label: string }) {
  if (tone === "ok") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
        <span className="h-1.5 w-1.5 rounded-full bg-[#1a8a6e]" />
        {label}
      </span>
    );
  }
  if (tone === "warn") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
        <span className="h-1.5 w-1.5 rounded-full bg-[#c8863a]" />
        {label}
      </span>
    );
  }
  if (tone === "self") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-usam-primary/10 px-2.5 py-1 text-[11px] font-semibold text-usam-primary">
        <Check className="h-3 w-3" /> {label}
      </span>
    );
  }
  return (
    <span className="chip-ready-pulse inline-flex items-center gap-1.5 rounded-full bg-[#1a8a6e] px-2.5 py-1 text-[11px] font-semibold text-white">
      <ArrowRight className="h-3 w-3" /> {label}
    </span>
  );
}

function AIConciergeCallout() {
  return (
    <Callout
      bg="#0a3836"
      text="#ffffff"
      reverse
      label="AI Concierge"
      headline="Your fair, intelligently planned."
      body="The AI Concierge ranks every action available to you — book this slot, join that session, follow up with this recruiter — by predicted impact and time left to act."
      visual={<AIConciergeMock />}
    />
  );
}

function AIConciergeMock() {
  const cards = [
    { urg: "NOW", color: "#c84a3a", title: "Join queue at Tahaluf — 6 ahead", why: "92% match · recruiter on floor", score: 92 },
    { urg: "TODAY", color: "#c8863a", title: "Confirm meeting with Nile Bank · 2:30 PM", why: "Pending response · 86% match", score: 86 },
    { urg: "TODAY", color: "#c8863a", title: "Attend AI in Finance keynote", why: "Maps to 4 of your saved roles", score: 78 },
    { urg: "THIS WEEK", color: "#becfcf", title: "Update CV with new project", why: "Boosts profile score +6", score: 74 },
  ];
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0d2826] p-5 shadow-usam-xl">
      <div className="flex items-center justify-between pb-3">
        <span className="usam-section-label" style={{ color: "#becfcf" }}>
          Next Best Actions
        </span>
        <span className="text-[11px]" style={{ color: "#8ea8a7" }}>Updated just now</span>
      </div>
      <ul className="space-y-2">
        {cards.map((c) => (
          <li
            key={c.title}
            className="flex items-center gap-3 rounded-lg bg-white/[0.04] p-3"
            style={{ borderLeft: `3px solid ${c.color}` }}
          >
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
              style={{
                background: "rgba(255,255,255,0.06)",
                color: c.score >= 80 ? "#becfcf" : "#ffffff",
              }}
            >
              {c.score}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span
                  className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider"
                  style={{ background: c.color, color: "white" }}
                >
                  {c.urg}
                </span>
                <span className="truncate text-sm font-semibold">{c.title}</span>
              </div>
              <p
                className="mt-1 ps-2 text-xs"
                style={{ color: "#becfcf", borderInlineStart: "2px solid #d8e4e4" }}
              >
                Why: {c.why}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function NetworkingLoungeCallout() {
  return (
    <Callout
      bg="#ececec"
      text="#0d1f1e"
      label="Networking Lounge"
      headline="Pull up a chair."
      body="Curated discussion tables running throughout the day. Deep talks, speed intros, open panels — pick a topic and drop in whenever."
      visual={<LoungeMock />}
    />
  );
}

function LoungeMock() {
  const tables = [
    { topic: "Breaking into Product", host: "Mariam · Tahaluf", filled: 5, total: 6 },
    { topic: "Engineering Careers in Fintech", host: "Hassan · Nile Bank", filled: 6, total: 6 },
    { topic: "Healthtech & Egypt 2030", host: "Dr. Yara · Mansour Health", filled: 3, total: 6 },
  ];
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {tables.map((t) => {
        const full = t.filled === t.total;
        return (
          <div
            key={t.topic}
            className={`usam-card p-5 text-center ${full ? "cursor-not-allowed opacity-70" : ""}`}
          >
            <SeatRing filled={t.filled} total={t.total} />
            <h4 className="mt-4 font-display text-sm font-semibold text-usam-primary">
              {t.topic}
            </h4>
            <p className="mt-1 text-[11px] text-muted-foreground">{t.host}</p>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider">
              {full ? (
                <span className="text-muted-foreground">Full</span>
              ) : (
                <span className="text-usam-primary">
                  {t.total - t.filled} seat{t.total - t.filled === 1 ? "" : "s"} open
                </span>
              )}
            </p>
          </div>
        );
      })}
    </div>
  );
}

function SeatRing({ filled, total }: { filled: number; total: number }) {
  const size = 84;
  const r = size / 2 - 8;
  const cx = size / 2;
  const cy = size / 2;
  const seats = Array.from({ length: total }, (_, i) => {
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      filled: i < filled,
    };
  });
  return (
    <svg width={size} height={size} className="mx-auto">
      {seats.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={5}
          fill={s.filled ? "#0a3836" : "transparent"}
          stroke={s.filled ? "#0a3836" : "#d8e4e4"}
          strokeWidth={1.5}
        />
      ))}
      <g transform={`translate(${cx - 8} ${cy - 8})`}>
        <Coffee size={16} color="#6b7c7b" />
      </g>
    </svg>
  );
}

/* ============================================================
   FOR EMPLOYERS
   ============================================================ */
function ForEmployers() {
  return (
    <section className="relative overflow-hidden bg-usam-primary text-white">
      <div className="absolute inset-0 opacity-25 usam-pattern-dark" aria-hidden />
      <div className="relative mx-auto w-full max-w-7xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="usam-section-label" style={{ color: "#becfcf" }}>
            For Employers
          </span>
          <h2 className="usam-page-title mt-3 text-3xl md:text-5xl">
            Recruit at Implement Fair
          </h2>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          <EmpFeature
            icon={Store}
            label="Your Branded Booth"
            body="Recruiter presence, open roles, and meeting slots — all in one place."
          />
          <EmpFeature
            icon={ScanLine}
            label="Smart Queue Management"
            body="Candidates queue digitally, you control the flow."
          />
          <EmpFeature
            icon={BarChart2}
            label="Measurable Outcomes"
            body="Booth visits, CVs, meetings, and pipeline — all tracked."
          />
        </div>

        <div className="mt-20 grid gap-5 md:grid-cols-4">
          <SponsorTier
            tier="Platinum"
            tone="gold"
            benefits={[
              "Main stage keynote slot",
              "Premium booth in Hall A",
              "Logo on every venue surface",
              "Dedicated success manager",
            ]}
            cta="Contact for Pricing"
          />
          <SponsorTier
            tier="Gold"
            tone="accent"
            benefits={[
              "Workshop session slot",
              "Booth in Hall A or B",
              "Logo on agenda + emails",
              "Pre-fair CV bundle",
            ]}
            cta="Apply Now"
          />
          <SponsorTier
            tier="Silver"
            tone="accent"
            benefits={[
              "Standard booth",
              "Logo on website",
              "Up to 4 recruiter passes",
              "Post-fair analytics report",
            ]}
            cta="Apply Now"
          />
          <SponsorTier
            tier="Bronze"
            tone="muted"
            benefits={[
              "Compact booth",
              "Listing in directory",
              "Up to 2 recruiter passes",
              "Lead capture tools",
            ]}
            cta="Apply Now"
          />
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-full bg-usam-gold px-6 py-3 text-sm font-semibold text-usam-primary hover:opacity-95"
          >
            Reserve Your Booth <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur hover:bg-white/10"
          >
            View Participation Packages
          </Link>
        </div>
      </div>
    </section>
  );
}

function EmpFeature({
  icon: Icon,
  label,
  body,
}: {
  icon: typeof Store;
  label: string;
  body: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-7 backdrop-blur">
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-usam-gold">
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="mt-5 font-display text-lg font-semibold">{label}</h3>
      <p className="mt-2 text-sm" style={{ color: "#becfcf" }}>
        {body}
      </p>
    </div>
  );
}

function SponsorTier({
  tier,
  tone,
  benefits,
  cta,
}: {
  tier: string;
  tone: "gold" | "accent" | "muted";
  benefits: string[];
  cta: string;
}) {
  const accent =
    tone === "gold" ? "#c4a44a" : tone === "accent" ? "#becfcf" : "#8ea8a7";
  return (
    <div className="flex flex-col rounded-2xl border border-white/10 bg-[#0d2826] p-6">
      <div className="flex items-center justify-between">
        <span className="usam-section-label" style={{ color: accent }}>
          {tier}
        </span>
        <span className="h-2 w-2 rounded-full" style={{ background: accent }} />
      </div>
      <ul className="mt-5 flex-1 space-y-2.5 text-sm" style={{ color: "#dbe6e5" }}>
        {benefits.map((b) => (
          <li key={b} className="flex gap-2">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
            {b}
          </li>
        ))}
      </ul>
      <Link
        to="/contact"
        className="mt-6 inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/5"
      >
        {cta}
      </Link>
    </div>
  );
}

/* ============================================================
   TESTIMONIALS
   ============================================================ */
function Testimonials() {
  const items = [
    {
      quote:
        "Implement Fair was the only fair where I left with 3 follow-up interviews scheduled.",
      name: "Sara M.",
      role: "Computer Science, Cairo University",
    },
    {
      quote:
        "The Smart Queue meant our recruiters spent time talking — not managing a crowd.",
      name: "Ahmed K.",
      role: "HR Director, Tahaluf Digital",
    },
    {
      quote:
        "We went from 800 to 3,200 attendees across three editions.",
      name: "Nour H.",
      role: "Implement Fair Organizing Team",
    },
  ];
  return (
    <section className="bg-background">
      <div className="mx-auto w-full max-w-7xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="usam-section-label">Voices</span>
          <h2 className="usam-page-title mt-3 text-3xl text-usam-primary md:text-4xl">
            What attendees say
          </h2>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {items.map((t) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, ease: EASE }}
              className="usam-card flex flex-col p-7"
            >
              <span aria-hidden className="font-display text-5xl leading-none text-usam-accent-soft">
                "
              </span>
              <blockquote className="-mt-3 text-base leading-relaxed text-foreground">
                {t.quote}
              </blockquote>
              <figcaption className="mt-6 border-t border-border pt-4 text-xs">
                <div className="font-semibold text-usam-primary">{t.name}</div>
                <div className="text-muted-foreground">{t.role}</div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   FAQ
   ============================================================ */
const FAQS = [
  {
    q: "Is Implement Fair free for students?",
    a: "Yes — registration and attendance are free for every student at an eligible Egyptian university.",
  },
  {
    q: "Which Egyptian universities are eligible?",
    a: "Implement Fair partners with public and private universities across Egypt. If your university isn't listed during signup, you can still register with your student email.",
  },
  {
    q: "Can I attend both days, or just one?",
    a: "Both. Your badge works for the full Saturday–Sunday programme. Many sessions only run once, so we recommend planning ahead in your Schedule.",
  },
  {
    q: "What is the Smart Queue system?",
    a: "A digital line. Open any booth from your phone, tap Join Queue, and walk around. We'll notify you when you're up — no standing required.",
  },
  {
    q: "Can I book meetings with companies before the fair?",
    a: "Yes. From March 1, you can request meeting slots with recruiters. Confirmed slots show up in your Schedule and sync to your calendar.",
  },
  {
    q: "What happens after the fair ends — do I lose my connections?",
    a: "No. Your applications, interviews, offers, and direct messages remain active for 30 days after the fair so conversations can convert.",
  },
  {
    q: "Is there an Arabic language option?",
    a: "Arabic + full RTL support ships in our next release. Today the platform runs in English; signage and on-site staff are bilingual.",
  },
];

function FAQ() {
  return (
    <section className="bg-usam-bg-card">
      <div className="mx-auto w-full max-w-3xl px-6 py-24">
        <div className="text-center">
          <span className="usam-section-label">Questions</span>
          <h2 className="usam-page-title mt-3 text-3xl text-usam-primary md:text-4xl">
            Frequently asked
          </h2>
        </div>
        <Accordion type="single" collapsible className="mt-10">
          {FAQS.map((f, i) => (
            <AccordionItem key={f.q} value={`f-${i}`}>
              <AccordionTrigger className="text-start text-base font-semibold text-foreground">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

/* ============================================================
   FINAL CTA
   ============================================================ */
function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-[#061f1e] text-white">
      <div className="absolute inset-0 opacity-30">
        <BrandPattern className="h-full w-full" />
      </div>
      <div className="relative mx-auto w-full max-w-4xl px-6 py-24 text-center">
        <h2
          className="usam-page-title"
          style={{ fontSize: "clamp(2rem, 4vw, 3.5rem)", letterSpacing: "-0.02em" }}
        >
          Implement Fair · Spring Edition 2026
        </h2>
        <p className="mt-4 text-lg" style={{ color: "#becfcf" }}>
          Cairo International Convention Centre · March 15–16
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-usam-primary shadow-usam-md hover:bg-usam-light"
          >
            Register Free as a Candidate <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur hover:bg-white/10"
          >
            Participate as an Employer
          </Link>
        </div>
        <p className="mt-6 text-xs" style={{ color: "#8ea8a7" }}>
          Questions? hello@implementfair.com
        </p>
      </div>
    </section>
  );
}
