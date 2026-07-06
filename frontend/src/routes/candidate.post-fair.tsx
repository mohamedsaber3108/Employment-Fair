import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Calendar, Lock, Sparkles, TrendingUp, Users } from "lucide-react";
import { useFeatureGate } from "@/utils/featureGates";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useUIStore } from "@/stores/useUIStore";
import { useActiveEvent, useEventStore } from "@/stores/useEventStore";
import { MOCK_COMPANIES, MOCK_JOBS } from "@/data/companies";
import { StatCard } from "@/components/data-display/StatCard";
import { UsamButton } from "@/components/usam/UsamButton";

export const Route = createFileRoute("/candidate/post-fair")({
  head: () => ({ meta: [{ title: "Post-Fair Summary — USAM" }] }),
  component: PostFairPage,
});

function PostFairPage() {
  const allowed = useFeatureGate("post_fair.access");
  if (!allowed) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center">
        <Lock size={32} className="mx-auto text-usam-text-muted" />
        <h1 className="mt-4 font-display text-2xl font-semibold">
          Available after the fair
        </h1>
        <p className="mt-2 text-sm text-usam-text-muted">
          You'll see your full recap as soon as the event ends.
        </p>
      </div>
    );
  }
  return <PostFairContent />;
}

function PostFairContent() {
  const event = useActiveEvent();
  const profile = useCandidateStore((s) => s.profile);
  const apps = useCandidateStore((s) => s.applications);
  const connections = useCandidateStore((s) => s.connections);
  const meetings = useCandidateStore((s) => s.meetings);
  const boothVisits = useCandidateStore((s) => s.boothVisits);
  const allEvents = useEventStore((s) => s.allEvents);
  const addToast = useUIStore((s) => s.addToast);

  const nextEvent = allEvents.find((e) => e.id !== event.id && e.status !== "ended");

  // Growth: skills referenced by jobs in visited companies that profile lacks
  const visited = boothVisits.length > 0 ? boothVisits : apps.map((a) => a.companyId);
  const referenced = MOCK_JOBS.filter((j) => visited.includes(j.companyId))
    .flatMap((j) => j.requiredSkills);
  const counts: Record<string, number> = {};
  referenced.forEach((s) => { counts[s] = (counts[s] ?? 0) + 1; });
  const profileSkills = profile.skills.map((s) => s.toLowerCase());
  const growth = Object.entries(counts)
    .filter(([s]) => !profileSkills.includes(s.toLowerCase()))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const stats = [
    { label: "Booths Visited", value: boothVisits.length, icon: Users },
    { label: "CVs Submitted", value: apps.filter((a) => a.source === "booth-drop").length, icon: TrendingUp },
    { label: "Meetings", value: meetings.length, icon: Calendar },
    { label: "Connections", value: connections.length, icon: Sparkles },
  ];

  const interviewItems = apps.filter((a) => a.status === "interview");
  const followUps = connections.slice(0, 3);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-6 py-10">
      <section className="rounded-2xl border border-usam-border bg-gradient-to-br from-usam-primary to-usam-primary-glow p-8 text-white">
        <h1 className="font-display text-3xl font-semibold">{event.title} — Recap</h1>
        <p className="mt-1 text-sm opacity-80">
          {new Date(event.startDate).toLocaleDateString()} – {new Date(event.endDate).toLocaleDateString()}
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="rounded-xl bg-white/10 p-4 backdrop-blur"
            >
              <div className="text-xs uppercase tracking-wider opacity-80">{s.label}</div>
              <div className="mt-1 font-display text-3xl font-semibold">{s.value}</div>
            </motion.div>
          ))}
        </div>
        <UsamButton
          variant="gold"
          className="mt-6"
          onClick={() => addToast({ title: "Your summary is being prepared…", variant: "info" })}
        >
          Download Summary
        </UsamButton>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold">Next Steps</h2>
        <div className="mt-3 space-y-3">
          {interviewItems.map((a) => {
            const co = MOCK_COMPANIES.find((c) => c.id === a.companyId);
            return (
              <div
                key={a.id}
                className="rounded-xl border-l-4 border-usam-error bg-usam-error/5 p-4 text-sm"
              >
                <div className="text-xs font-semibold uppercase tracking-widest text-usam-error">URGENT</div>
                <div className="mt-1 font-semibold">Respond to {co?.name} interview invite</div>
              </div>
            );
          })}
          {followUps.map((c) => {
            const co = MOCK_COMPANIES.find((x) => x.id === c.companyId);
            return (
              <div
                key={c.id}
                className="rounded-xl border-l-4 border-usam-gold bg-usam-gold/5 p-4 text-sm"
              >
                <div className="text-xs font-semibold uppercase tracking-widest text-usam-gold">THIS WEEK</div>
                <div className="mt-1 font-semibold">Follow up with {co?.name}</div>
              </div>
            );
          })}
          <div className="rounded-xl border-l-4 border-usam-neutral bg-usam-light p-4 text-sm">
            <div className="text-xs font-semibold uppercase tracking-widest text-usam-text-muted">ONGOING</div>
            <div className="mt-1 font-semibold">Keep your profile updated for the next fair</div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold">Growth Recommendations</h2>
        <p className="mt-1 text-sm text-usam-text-muted">
          Skills mentioned by companies you visited that aren't in your profile yet.
        </p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {growth.map(([skill, count]) => (
            <li
              key={skill}
              className="flex items-center justify-between rounded-xl border border-usam-border bg-white p-3 text-sm"
            >
              <div>
                <div className="font-semibold">{skill}</div>
                <div className="text-xs text-usam-text-muted">Mentioned {count} time{count === 1 ? "" : "s"}</div>
              </div>
              <UsamButton size="sm" variant="ghost">Add to profile</UsamButton>
            </li>
          ))}
          {growth.length === 0 && (
            <li className="text-sm text-usam-text-muted">No skill gaps detected — nice work.</li>
          )}
        </ul>
      </section>

      {nextEvent && (
        <section className="rounded-2xl border border-usam-border bg-white p-6 shadow-usam-sm">
          <div className="text-xs uppercase tracking-wider text-usam-text-muted">Next USAM event</div>
          <h2 className="mt-1 font-display text-xl font-semibold">{nextEvent.title}</h2>
          <p className="mt-1 text-sm text-usam-text-muted">{nextEvent.location}</p>
          <UsamButton className="mt-4">Register in 1 click</UsamButton>
        </section>
      )}
    </div>
  );
}
