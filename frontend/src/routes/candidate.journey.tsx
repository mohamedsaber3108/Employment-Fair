import { createFileRoute, Link } from "@tanstack/react-router";
import { Briefcase, Layers, Users } from "lucide-react";

export const Route = createFileRoute("/candidate/journey")({
  head: () => ({ meta: [{ title: "My Journey — USAM" }] }),
  component: JourneyHub,
});

const ITEMS = [
  { to: "/candidate/matches", title: "Matches", description: "Positions and companies tailored to you.", icon: Layers },
  { to: "/candidate/applications", title: "Applications", description: "Pipeline from submitted to offer.", icon: Briefcase },
  { to: "/candidate/connections", title: "Connections", description: "Your fair network — recruiters and companies.", icon: Users },
] as const;

function JourneyHub() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <header>
        <h1 className="font-display text-3xl font-semibold">My Journey</h1>
        <p className="mt-1 text-sm text-usam-text-muted">
          Everything that happens to you through the fair lives here.
        </p>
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
