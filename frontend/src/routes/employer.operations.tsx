import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { Workflow, Calendar, MessageCircle, UsersRound } from "lucide-react";

export const Route = createFileRoute("/employer/operations")({
  head: () => ({ meta: [{ title: "Operations — USAM" }] }),
  component: OperationsLayout,
});

const TABS = [
  { to: "/employer/operations/interviews", label: "Interviews", icon: Workflow },
  { to: "/employer/operations/meetings", label: "Meetings", icon: Calendar },
  { to: "/employer/operations/messages", label: "Messages", icon: MessageCircle },
  { to: "/employer/operations/team", label: "Team", icon: UsersRound },
] as const;

function OperationsLayout() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div>
      <div className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-1 px-6">
          {TABS.map(({ to, label, icon: Icon }) => {
            const active = path === to || (to === "/employer/operations/interviews" && path === "/employer/operations");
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
