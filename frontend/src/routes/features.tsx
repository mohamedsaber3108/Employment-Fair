import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Sparkles,
  Calendar,
  CheckSquare,
  BookOpen,
  Users,
  Map,
  Coffee,
  Zap,
  ClipboardList,
  Award,
  MessageSquare,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { Footer } from "@/components/layout/Footer";
import { MatchScoreRing } from "@/components/usam/MatchScoreRing";
import { UsamButton } from "@/components/usam/UsamButton";

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Features — Implement Fair Platform" },
      {
        name: "description",
        content:
          "Every feature USAM runs Implement Fair on — from AI matching and Smart Queue to offer management.",
      },
      { property: "og:title", content: "Features — Implement Fair Platform" },
      {
        property: "og:description",
        content: "Built for in-person fairs. Everything from pre-registration to post-fair offers.",
      },
    ],
  }),
  component: FeaturesPage,
});

type IconCmp = typeof Sparkles;
interface Feature {
  icon: IconCmp;
  headline: string;
  body: string;
  visual: React.ReactNode;
}

interface Group {
  label: string;
  bg: string;
  features: Feature[];
}

// -------- Visual mocks --------
const VMatch = () => (
  <div className="flex items-center gap-4">
    <MatchScoreRing score={87} size="md" />
    <div className="flex flex-wrap gap-1.5">
      {["React", "Python", "SQL"].map((s) => (
        <span
          key={s}
          className="rounded-full bg-usam-primary/10 px-2.5 py-0.5 text-xs font-semibold text-usam-primary"
        >
          {s}
        </span>
      ))}
    </div>
  </div>
);

const VBooking = () => {
  const slots = [
    "10:00",
    "10:30",
    "11:00",
    "11:30",
    "12:00",
    "12:30",
    "13:00",
    "13:30",
  ];
  return (
    <div className="grid grid-cols-4 gap-1.5">
      {slots.map((t, i) => {
        const filled = [0, 2, 5].includes(i);
        const selected = i === 4;
        return (
          <div
            key={t}
            className={`rounded-md py-2 text-center text-[11px] font-semibold ${
              selected
                ? "bg-usam-primary text-white"
                : filled
                  ? "bg-muted text-muted-foreground line-through"
                  : "border border-border bg-card text-foreground"
            }`}
          >
            {t}
          </div>
        );
      })}
    </div>
  );
};

const VChecklist = () => {
  const items = [
    { t: "Profile complete", done: true },
    { t: "CV uploaded", done: true },
    { t: "Top 5 companies shortlisted", done: true },
    { t: "Pitch recorded", done: false },
    { t: "Sessions reserved", done: false },
  ];
  return (
    <ul className="space-y-1.5 text-sm">
      {items.map((i) => (
        <li key={i.t} className="flex items-center gap-2">
          <span
            className={`flex h-4 w-4 items-center justify-center rounded-sm border ${
              i.done ? "border-usam-primary bg-usam-primary text-white" : "border-border bg-card"
            }`}
          >
            {i.done && (
              <svg viewBox="0 0 12 12" className="h-3 w-3">
                <path d="M2 6.5L5 9L10 3" stroke="currentColor" strokeWidth="2" fill="none" />
              </svg>
            )}
          </span>
          <span className={i.done ? "text-muted-foreground line-through" : "text-foreground"}>{i.t}</span>
        </li>
      ))}
    </ul>
  );
};

const VSessions = () => (
  <div className="space-y-2">
    {[
      { t: "The Future of Work in Egypt", time: "11:30", zone: "Main Auditorium", tag: "KEYNOTE" },
      { t: "Negotiate Your First Salary", time: "10:30", zone: "Studio 1", tag: "WORKSHOP" },
    ].map((s) => (
      <div key={s.t} className="rounded-lg border border-border bg-card p-2.5">
        <div className="text-[10px] font-semibold text-usam-primary">{s.tag}</div>
        <div className="text-xs font-semibold">{s.t}</div>
        <div className="text-[11px] text-muted-foreground">
          {s.time} · {s.zone}
        </div>
      </div>
    ))}
  </div>
);

const VQueue = () => (
  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
    <div className="text-[11px] font-semibold text-emerald-700">SMART QUEUE</div>
    <div className="mt-0.5 text-sm font-semibold text-foreground">Atlas Bank · Booth B-08</div>
    <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> Ready — head over
    </div>
  </div>
);

const VHallMap = () => (
  <svg viewBox="0 0 200 100" className="h-24 w-full">
    <rect x="2" y="2" width="60" height="44" rx="4" fill="#1a8a6e" opacity="0.85" />
    <rect x="68" y="2" width="60" height="44" rx="4" fill="#c4a44a" opacity="0.85" />
    <rect x="134" y="2" width="60" height="44" rx="4" fill="#0a3836" opacity="0.85" />
    <rect x="2" y="52" width="92" height="44" rx="4" fill="#becfcf" opacity="0.8" />
    <rect x="100" y="52" width="94" height="44" rx="4" fill="#1a8a6e" opacity="0.6" />
    <text x="32" y="28" textAnchor="middle" fill="white" fontSize="9" fontWeight="700">
      CALM
    </text>
    <text x="98" y="28" textAnchor="middle" fill="white" fontSize="9" fontWeight="700">
      BUSY
    </text>
    <text x="164" y="28" textAnchor="middle" fill="white" fontSize="9" fontWeight="700">
      PACKED
    </text>
  </svg>
);

const VLounge = () => (
  <div className="rounded-lg border border-border bg-card p-3">
    <div className="text-[11px] font-semibold text-muted-foreground">DISCUSSION TABLE</div>
    <div className="text-sm font-semibold">Working in cloud infra</div>
    <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
      <span>4 / 6 seated</span>
      <button className="rounded-full bg-usam-primary px-3 py-1 text-[11px] font-semibold text-white">
        Join table
      </button>
    </div>
  </div>
);

const VAI = () => (
  <div className="rounded-lg border border-usam-gold/40 bg-[#fbf3dc]/60 p-3">
    <div className="flex items-start justify-between gap-2">
      <div>
        <div className="text-[11px] font-semibold text-[#7a5d10]">NEXT BEST ACTION · NOW</div>
        <div className="text-sm font-semibold text-foreground">Book a slot with Atlas Bank</div>
      </div>
      <MatchScoreRing score={92} size="sm" />
    </div>
  </div>
);

const VKanban = () => (
  <div className="grid grid-cols-3 gap-1.5 text-[10px]">
    {["Applied", "Shortlisted", "Interview"].map((c, i) => (
      <div key={c} className="rounded-md bg-muted p-1.5">
        <div className="font-semibold text-muted-foreground">{c}</div>
        <div className="mt-1 space-y-1">
          {Array.from({ length: 3 - i }).map((_, k) => (
            <div key={k} className="rounded bg-card px-1.5 py-1 text-foreground shadow-sm">
              Co · Role
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

const VInterview = () => (
  <div className="rounded-lg border border-border bg-card p-3">
    <div className="text-[11px] font-semibold text-usam-primary">INTERVIEW INVITE</div>
    <div className="text-sm font-semibold">Atlas Bank · Backend Engineer</div>
    <div className="mt-1 text-xs text-muted-foreground">3 proposed slots</div>
    <button className="mt-2 rounded-full bg-usam-primary px-3 py-1 text-[11px] font-semibold text-white">
      Accept slot
    </button>
  </div>
);

const VOffer = () => (
  <div className="rounded-lg border-2 border-usam-gold bg-[#fbf3dc]/40 p-3">
    <div className="text-[11px] font-semibold text-[#7a5d10]">OFFER</div>
    <div className="text-sm font-semibold">Vodafone Egypt</div>
    <div className="text-xs text-muted-foreground">Associate Product Manager</div>
    <div className="mt-1 text-[11px] text-foreground">Expires in 7 days</div>
  </div>
);

const VMessages = () => (
  <div className="space-y-1.5">
    <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-usam-primary px-3 py-1.5 text-xs text-white">
      Thanks for the chat at the fair — when can we meet?
    </div>
    <div className="max-w-[80%] rounded-2xl rounded-bl-sm bg-muted px-3 py-1.5 text-xs text-foreground">
      Glad to! Tuesday at 11 works.
    </div>
  </div>
);

const GROUPS: Group[] = [
  {
    label: "Before the Fair",
    bg: "bg-background",
    features: [
      {
        icon: Sparkles,
        headline: "AI Match",
        body: "Your profile is scored against every employer at the fair. See who matches you — and why — before you leave home.",
        visual: <VMatch />,
      },
      {
        icon: Calendar,
        headline: "Book before you arrive",
        body: "Reserve your slot at a booth and add it to your agenda. No waiting, no guessing.",
        visual: <VBooking />,
      },
      {
        icon: CheckSquare,
        headline: "Your pre-fair checklist",
        body: "Research companies, refine your pitch, check your CV — all guided steps before the fair opens.",
        visual: <VChecklist />,
      },
      {
        icon: BookOpen,
        headline: "Browse the program",
        body: "All keynotes, workshops, and networking sessions listed. Register for the ones you want.",
        visual: <VSessions />,
      },
    ],
  },
  {
    label: "At the Fair",
    bg: "bg-[#f7fafa]",
    features: [
      {
        icon: Users,
        headline: "Smart Queue — join from anywhere",
        body: "Join a company's queue from your phone. Get called when it's your turn — no physical line.",
        visual: <VQueue />,
      },
      {
        icon: Map,
        headline: "Find your way, instantly",
        body: "Color-coded live map of every hall, zone, and stage. See density, capacity, and directions.",
        visual: <VHallMap />,
      },
      {
        icon: Coffee,
        headline: "Drop into a table",
        body: "Discussion tables running all day. Deep talks, speed intros, open Q&As — pick and join.",
        visual: <VLounge />,
      },
      {
        icon: Zap,
        headline: "Your fair, intelligently planned",
        body: "Ranked actions based on what will help you most right now — considering your time, your matches, and what's about to close.",
        visual: <VAI />,
      },
    ],
  },
  {
    label: "After the Fair",
    bg: "bg-background",
    features: [
      {
        icon: ClipboardList,
        headline: "Track every application",
        body: "See the status of every CV you dropped — applied, viewed, shortlisted, or in process.",
        visual: <VKanban />,
      },
      {
        icon: Calendar,
        headline: "Respond to interview invitations",
        body: "Companies send interview invitations through USAM. Pick a slot, prepare, and track outcomes.",
        visual: <VInterview />,
      },
      {
        icon: Award,
        headline: "Receive and respond to offers",
        body: "Formal offer cards with expiry date. Accept, decline, or request an extension.",
        visual: <VOffer />,
      },
      {
        icon: MessageSquare,
        headline: "Keep the conversation going",
        body: "Mutual connections from the fair — message them for 30 days after the event closes.",
        visual: <VMessages />,
      },
    ],
  },
];

function FeatureCard({ feature }: { feature: Feature }) {
  const Icon = feature.icon;
  return (
    <div className="usam-card flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-6">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-usam-primary/10 text-usam-primary">
        <Icon size={20} />
      </div>
      <div>
        <h3 className="font-display text-lg font-semibold leading-tight text-foreground">
          {feature.headline}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
      </div>
      <div className="mt-auto rounded-xl border border-border bg-background p-3">{feature.visual}</div>
    </div>
  );
}

function FeaturesPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicNavbar />
      <main>
        {/* Header */}
        <section className="border-b border-border bg-gradient-to-b from-[#f7fafa] to-background">
          <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
            <div className="usam-section-label text-usam-primary">WHAT USAM DOES</div>
            <h1 className="usam-page-title mt-3 text-4xl md:text-5xl">
              Every feature Implement Fair runs on.
            </h1>
            <p className="mt-4 max-w-2xl text-base text-muted-foreground md:text-lg">
              Built for in-person fairs. Everything from pre-registration to post-fair offers.
            </p>
          </div>
        </section>

        {/* Groups */}
        {GROUPS.map((g, gi) => (
          <section key={g.label} className={g.bg}>
            <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
              <div className="mb-8 flex items-center gap-3">
                <span className="text-xs font-bold text-muted-foreground">{`0${gi + 1}`}</span>
                <span className="h-px flex-1 bg-border" />
                <h2 className="font-display text-2xl font-bold md:text-3xl">{g.label}</h2>
              </div>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                {g.features.map((f) => (
                  <FeatureCard key={f.headline} feature={f} />
                ))}
              </div>
            </div>
          </section>
        ))}

        {/* Summary stat */}
        <section className="border-y border-border bg-[#061f1e] text-white">
          <div className="mx-auto grid max-w-6xl gap-4 px-6 py-10 text-center sm:grid-cols-3">
            {[
              { n: "12", l: "platform features" },
              { n: "2-day", l: "fair covered" },
              { n: "Profile → Offer", l: "end to end" },
            ].map((s) => (
              <div key={s.l}>
                <div className="font-display text-3xl font-bold text-usam-gold">{s.n}</div>
                <div className="mt-1 text-sm text-white/70">{s.l}</div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-6 py-16 text-center">
          <h2 className="font-display text-3xl font-bold">Ready to walk in prepared?</h2>
          <p className="mt-2 text-muted-foreground">
            Register for Implement Fair and unlock every feature.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/register">
              <UsamButton size="lg">Register for Implement Fair →</UsamButton>
            </Link>
            <Link to="/agenda">
              <UsamButton size="lg" variant="ghost">
                See the full program →
              </UsamButton>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
