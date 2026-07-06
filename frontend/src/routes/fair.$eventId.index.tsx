import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Award, Calendar, Flame, Trophy, Users } from "lucide-react";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useEventStore } from "@/stores/useEventStore";
import { MOCK_BOOTHS, MOCK_COMPANIES } from "@/data/companies";
import { MOCK_SESSIONS } from "@/data/sessions";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamBadge } from "@/components/usam/UsamBadge";

export const Route = createFileRoute("/fair/$eventId/")({
  head: () => ({ meta: [{ title: "Fair Home — USAM" }] }),
  component: FairHome,
});

function FairHome() {
  const { eventId } = useParams({ from: "/fair/$eventId/" });
  const event = useEventStore((s) => s.currentEvent());
  const profile = useCandidateStore((s) => s.profile);
  const meetings = useCandidateStore((s) => s.meetings);
  const savedCompanies = useCandidateStore((s) => s.savedCompanies);

  // Live session
  const liveSession = MOCK_SESSIONS.find((s) => {
    const start = new Date(s.startAt).getTime();
    const end = new Date(s.endAt).getTime();
    return Date.now() >= start && Date.now() <= end;
  }) ?? MOCK_SESSIONS[0];

  // Most active booth
  const mostActive = useMemo(() => {
    const booth = [...MOCK_BOOTHS].sort((a, b) => (b.stats.activeNow ?? 0) - (a.stats.activeNow ?? 0))[0];
    const company = MOCK_COMPANIES.find((c) => c.id === booth.companyId);
    return { booth, company };
  }, []);

  // Today timeline
  const todayItems = useMemo(() => {
    const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();
    const items = [
      ...meetings.filter((m) => isToday(m.slot)).map((m) => ({
        id: m.id,
        kind: "meeting" as const,
        time: m.slot,
        title: `Meeting with ${MOCK_COMPANIES.find((c) => c.id === m.companyId)?.name ?? "company"}`,
      })),
      ...MOCK_SESSIONS.filter((s) => isToday(s.startAt))
        .slice(0, 3)
        .map((s) => ({ id: s.id, kind: "session" as const, time: s.startAt, title: s.title })),
    ].sort((a, b) => +new Date(a.time) - +new Date(b.time));
    const upcoming = items.find((i) => +new Date(i.time) >= Date.now());
    return { items, nextId: upcoming?.id };
  }, [meetings]);

  // Saved companies with open booths
  const savedOpen = useMemo(() => {
    return savedCompanies
      .map((id) => {
        const company = MOCK_COMPANIES.find((c) => c.id === id);
        const booth = MOCK_BOOTHS.find((b) => b.companyId === id);
        return company && booth ? { company, booth } : null;
      })
      .filter((x): x is { company: NonNullable<ReturnType<typeof MOCK_COMPANIES.find>>; booth: NonNullable<ReturnType<typeof MOCK_BOOTHS.find>> } =>
        !!x && x.booth.status === "live",
      );
  }, [savedCompanies]);

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-6">
      {/* Hero stats */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
          <Stat icon={Users} label="Companies" value={`${event.stats.companies}`} />
          <Stat icon={Flame} label="Attendees" value={`${event.stats.registered}`} />
          <Stat icon={Calendar} label="Meetings happening now" value={`${89}`} />
        </div>
      </div>

      {/* Right now */}
      <section className="mt-6">
        <h2 className="font-display text-lg font-semibold">Right now</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-usam-primary/30 bg-gradient-to-br from-usam-primary/5 to-usam-primary/20 p-5">
            <UsamBadge variant="live">Live now on Main Stage</UsamBadge>
            <p className="mt-3 font-display text-lg font-semibold">{liveSession.title}</p>
            <p className="text-sm text-muted-foreground">{liveSession.speaker.name} · {liveSession.speaker.title}</p>
            <Link to="/fair/$eventId/stage" params={{ eventId }} className="mt-3 inline-flex text-sm font-semibold text-usam-primary hover:underline">
              Watch live →
            </Link>
          </div>
          {mostActive.company && (
            <div className="rounded-2xl border border-border bg-card p-5">
              <UsamBadge variant="warning"><Flame size={12} /> Most active booth</UsamBadge>
              <p className="mt-3 font-display text-lg font-semibold">{mostActive.company.name}</p>
              <p className="text-sm text-muted-foreground">
                {mostActive.booth.stats.activeNow} people there right now
              </p>
              <Link
                to="/fair/$eventId/expo/$boothId"
                params={{ eventId, boothId: mostActive.booth.id }}
                className="mt-3 inline-flex text-sm font-semibold text-usam-primary hover:underline"
              >
                Visit booth →
              </Link>
            </div>
          )}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Today's schedule */}
        <section className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Today's schedule</h2>
            <Link to="/candidate/meetings" className="text-xs text-usam-primary hover:underline">My meetings</Link>
          </div>
          {todayItems.items.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Nothing on your calendar today. Browse companies and book a meeting to fill it up.
            </p>
          ) : (
            <ol className="mt-3 space-y-2">
              {todayItems.items.map((i) => (
                <li
                  key={i.id}
                  className={`flex items-center gap-3 rounded-lg border p-3 ${
                    i.id === todayItems.nextId ? "border-usam-primary bg-usam-accent-soft" : "border-border"
                  }`}
                >
                  <div className="w-16 text-xs font-medium text-muted-foreground tabular-nums">
                    {new Date(i.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                  <span className="flex-1 text-sm">{i.title}</span>
                  <UsamBadge variant={i.kind === "meeting" ? "accent" : "neutral"}>{i.kind}</UsamBadge>
                </li>
              ))}
            </ol>
          )}

          <h3 className="mt-6 font-display text-base font-semibold">Your saved companies open now</h3>
          {savedOpen.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              None of your saved companies are open yet — check back later.
            </p>
          ) : (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {savedOpen.map(({ company, booth }) => (
                <Link
                  key={company.id}
                  to="/fair/$eventId/expo/$boothId"
                  params={{ eventId, boothId: booth.id }}
                  className="flex items-center gap-3 rounded-lg border border-border p-3 hover:border-usam-primary"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-usam-accent-soft text-lg">
                    {company.logoUrl}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{company.name}</p>
                    <p className="text-xs text-usam-success">● Open · {booth.stats.activeNow ?? 0} here now</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Points widget */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-usam-gold/40 bg-gradient-to-br from-usam-gold/10 to-usam-gold/30 p-5">
            <div className="flex items-center gap-2 text-usam-gold">
              <Trophy size={16} />
              <span className="text-xs font-semibold uppercase tracking-widest">Your points today</span>
            </div>
            <p className="mt-2 font-display text-4xl font-semibold">
              <PointsCounter target={profile.usamPoints} />
            </p>
            <p className="mt-2 text-sm text-foreground/80">
              You're ranked <strong>#23</strong> on today's leaderboard.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <Award size={14} className="text-usam-primary" />
              <h3 className="text-sm font-semibold">Most active today</h3>
            </div>
            <ol className="mt-3 space-y-1.5 text-xs">
              {Array.from({ length: 5 }).map((_, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="w-5 text-muted-foreground">#{i + 1}</span>
                  <UsamAvatar name={["Layla M", "Omar A", "Reem S", "Karim B", "Dana H"][i]} size="xs" />
                  <span className="flex-1">{["Layla M.", "Omar A.", "Reem S.", "Karim B.", "Dana H."][i]}</span>
                  <span className="text-muted-foreground">{420 - i * 35} pts</span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-usam-accent-soft text-usam-primary">
        <Icon size={16} />
      </span>
      <div>
        <p className="font-display text-xl font-semibold leading-tight">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

function PointsCounter({ target }: { target: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      setV(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return <>{v}</>;
}
