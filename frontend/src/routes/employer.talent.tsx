import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { Briefcase, Users, ListChecks, Zap } from "lucide-react";

export const Route = createFileRoute("/employer/talent")({
  head: () => ({ meta: [{ title: "Talent — USAM" }] }),
  component: TalentLayout,
});

const TABS = [
  { to: "/employer/talent/positions", label: "Positions", icon: Briefcase },
  { to: "/employer/talent/candidates", label: "Attendees", icon: Users },
  { to: "/employer/talent/shortlist", label: "Shortlist", icon: ListChecks },
  { to: "/employer/talent/leads", label: "Interactions", icon: Zap },
] as const;

function TalentLayout() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div>
      <div className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-1 px-6">
          {TABS.map(({ to, label, icon: Icon }) => {
            const active = path === to || (to === "/employer/talent/positions" && path === "/employer/talent");
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 border-b-2 px-4 py-3 text-sm font-medium ${
                  active ? "border-usam-primary text-usam-primary" : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon size={14} /> {label}
              </Link>
            );
          })}
        </div>
      </div>
      <Outlet />
    </div>
  );
}
