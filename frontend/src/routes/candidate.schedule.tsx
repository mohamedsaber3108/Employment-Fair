import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarClock, ClipboardList, Sparkles } from "lucide-react";

export const Route = createFileRoute("/candidate/schedule")({
  head: () => ({ meta: [{ title: "Schedule — USAM" }] }),
  component: ScheduleHub,
});

const ITEMS = [
  { to: "/candidate/meetings", title: "Meetings", description: "1:1s with recruiters.", icon: CalendarClock },
  { to: "/candidate/prepare", title: "Prepare Hub", description: "Plan your fair day, pitch and CV.", icon: ClipboardList },
  { to: "/candidate/post-fair", title: "Post-Fair", description: "Your recap and next steps.", icon: Sparkles },
] as const;

function ScheduleHub() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <header>
        <h1 className="font-display text-3xl font-semibold">Schedule</h1>
        <p className="mt-1 text-sm text-usam-text-muted">Plan and review your fair experience.</p>
      </header>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {ITEMS.map(({ to, title, description, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="rounded-2xl border border-usam-border bg-white p-6 shadow-usam-sm transition hover:shadow-usam-lg"
          >
            <Icon className="h-6 w-6 text-usam-primary" />
            <h2 className="mt-3 font-display text-lg font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-usam-text-muted">{description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
