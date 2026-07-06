import { createFileRoute, Link, Outlet, useParams, useRouterState } from "@tanstack/react-router";
import { Building2, Calendar as CalendarIcon, HelpCircle, LayoutGrid, Radio, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useEventStore } from "@/stores/useEventStore";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useFeatureGate } from "@/hooks/useFeatureGate";
import { CountdownTimer } from "@/components/usam/CountdownTimer";
import { UsamLogo } from "@/assets/logo/usam-logo";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { MOCK_COMPANIES } from "@/data/companies";

export const Route = createFileRoute("/fair/$eventId")({
  head: () => ({ meta: [{ title: "Fair Hub — USAM" }] }),
  component: FairShell,
});

const TABS = [
  { id: "home", to: "/fair/$eventId" as const, label: "Fair Home", icon: Radio, exact: true },
  { id: "expo", to: "/fair/$eventId/expo" as const, label: "Exhibition Hall", icon: Building2 },
  { id: "stage", to: "/fair/$eventId/stage" as const, label: "Main Stage", icon: LayoutGrid },
  { id: "program", to: "/fair/$eventId/program" as const, label: "Program", icon: CalendarIcon },
  { id: "sessions", to: "/fair/$eventId/sessions" as const, label: "Sessions", icon: CalendarIcon },
  { id: "lounge", to: "/fair/$eventId/lounge" as const, label: "Networking", icon: Users },
  { id: "help", to: "/fair/$eventId/help" as const, label: "Help", icon: HelpCircle },
];

const ANNOUNCEMENTS = [
  "Live now: Tahaluf Digital keynote on the Main Stage",
  "Speed networking starts in 15 minutes — join from the Networking tab",
  "Aramco Digital is hiring 12 roles — visit their booth",
  "Workshop: From Intern to Senior Engineer — Hall B at 14:00",
  "Career coaches are available all day in the Lounge",
];

function FairShell() {
  const { eventId } = useParams({ from: "/fair/$eventId" });
  const allowed = useFeatureGate("fair_hub.access");
  const event = useEventStore((s) => s.currentEvent());
  const profile = useCandidateStore((s) => s.profile);
  const path = useRouterState({ select: (s) => s.location.pathname });

  // Pre-fair
  if (event.status === "published" || event.status === "draft") {
    return <PreFairState eventId={eventId} />;
  }
  // Post-fair
  if (event.status === "ended") {
    return <PostFairState eventId={eventId} />;
  }
  if (!allowed) {
    return <PreFairState eventId={eventId} />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-3">
            <UsamLogo className="h-7 w-auto text-usam-primary" />
            <span className="hidden font-display text-sm font-semibold md:inline">{event.title}</span>
          </div>
          <div className="flex items-center gap-3">
            <UsamBadge variant="live">
              <Radio size={12} /> LIVE
            </UsamBadge>
            <span className="hidden text-xs text-muted-foreground md:inline">Day 1 of 3</span>
            <UsamAvatar name={profile.name} src={profile.avatarUrl} size="sm" />
            <Link to="/candidate" className="text-xs text-usam-primary hover:underline">
              Exit fair
            </Link>
          </div>
        </div>
      </header>

      {/* Announcement ticker */}
      <AnnouncementTicker />

      {/* Tab nav */}
      <nav className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-[1440px] gap-1 overflow-x-auto px-6">
          {TABS.map((t) => {
            const active = t.exact ? path === `/fair/${eventId}` : path.startsWith(t.to.replace("$eventId", eventId));
            const Icon = t.icon;
            return (
              <Link
                key={t.id}
                to={t.to}
                params={{ eventId }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition ${
                  active ? "bg-usam-primary text-white" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon size={14} /> {t.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <main>
        <Outlet />
      </main>
    </div>
  );
}

function AnnouncementTicker() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIdx((i) => (i + 1) % ANNOUNCEMENTS.length), 4000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="border-b border-border bg-usam-accent-soft/60">
      <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-6 py-2 text-xs">
        <span className="rounded-full bg-usam-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-white">
          Live
        </span>
        <p className="truncate text-usam-primary">{ANNOUNCEMENTS[idx]}</p>
      </div>
    </div>
  );
}

function PreFairState({ eventId }: { eventId: string }) {
  const event = useEventStore((s) => s.currentEvent());
  const profile = useCandidateStore((s) => s.profile);
  const featured = useMemo(() => MOCK_COMPANIES.slice(0, 12), []);

  return (
    <main className="relative min-h-screen overflow-hidden bg-usam-bg-darkest text-white">
      <div className="usam-pattern-dark absolute inset-0 opacity-50" aria-hidden />
      <div className="relative mx-auto max-w-5xl px-6 py-16">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-usam-accent-soft">
            Fair Hub · Opens soon
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold md:text-5xl">
            {event.title}
          </h1>
          <p className="mt-2 text-usam-accent-soft">
            {new Date(event.startDate).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </p>

          <div className="mt-10 flex justify-center">
            <CountdownTimer target={event.startDate} size="lg" variant="dark" />
          </div>

          <div className="mt-10 inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm">
            <span>Your preparation score</span>
            <strong className="text-usam-gold">{profile.profileScore}%</strong>
            <Link to="/candidate/prepare" className="text-xs text-usam-gold hover:underline">
              Open Prepare Hub →
            </Link>
          </div>
        </div>

        <section className="mt-16">
          <h2 className="text-center font-display text-xl font-semibold">Registered companies</h2>
          <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
            {featured.map((c) => (
              <div key={c.id} className="flex aspect-square items-center justify-center rounded-2xl bg-white/5 text-2xl">
                {c.logoUrl}
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-center font-display text-xl font-semibold">What to expect when the fair opens</h2>
          <ul className="mx-auto mt-6 max-w-2xl space-y-2 text-sm text-usam-accent-soft">
            <li className="rounded-xl border border-white/10 bg-white/5 p-4">
              <strong className="text-white">Walk the hall.</strong> 67 company booths with live recruiters answering questions in real time.
            </li>
            <li className="rounded-xl border border-white/10 bg-white/5 p-4">
              <strong className="text-white">Watch the Main Stage.</strong> Keynotes, panels, and AMAs streamed all three days.
            </li>
            <li className="rounded-xl border border-white/10 bg-white/5 p-4">
              <strong className="text-white">Book meetings.</strong> Lock in 1:1 conversations with recruiters whose openings match your goals.
            </li>
            <li className="rounded-xl border border-white/10 bg-white/5 p-4">
              <strong className="text-white">Speed network.</strong> 5-minute conversations with peers and recruiters in the Networking Lounge.
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}

function PostFairState({ eventId }: { eventId: string }) {
  const event = useEventStore((s) => s.currentEvent());
  return (
    <main className="min-h-screen bg-usam-bg-darkest text-white">
      <div className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-usam-accent-soft">Fair concluded</p>
        <h1 className="mt-3 font-display text-4xl font-semibold md:text-5xl">This fair has ended</h1>
        <p className="mt-2 text-usam-accent-soft">
          Thanks for being part of {event.title}. Your meetings, applications, and connections are saved in your dashboard.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/candidate/post-fair">
            <UsamButton variant="primary">View your post-fair summary</UsamButton>
          </Link>
          <Link to="/">
            <UsamButton variant="secondary">Browse the next USAM event</UsamButton>
          </Link>
        </div>
      </div>
    </main>
  );
}
