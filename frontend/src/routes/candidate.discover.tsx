import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { Building2, Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/candidate/discover")({
  head: () => ({ meta: [{ title: "Discover — USAM" }] }),
  component: DiscoverLayout,
});

const TABS = [
  { to: "/candidate/discover/companies", label: "Companies", icon: Building2 },
  { to: "/candidate/discover/positions", label: "Open Positions", icon: Briefcase },
] as const;

function DiscoverLayout() {
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <header>
        <h1 className="font-display text-3xl font-semibold text-usam-text-primary">
          Discover the Fair
        </h1>
        <p className="mt-1 text-sm text-usam-text-muted">
          Explore the companies and positions taking part in USAM this edition.
        </p>
      </header>

      <nav className="mt-6 flex gap-1 border-b border-usam-border">
        {TABS.map(({ to, label, icon: Icon }) => {
          const active = pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors",
                active
                  ? "border-usam-primary text-usam-primary"
                  : "border-transparent text-usam-text-muted hover:text-usam-text-primary",
              )}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6">
        <Outlet />
      </div>
    </div>
  );
}
