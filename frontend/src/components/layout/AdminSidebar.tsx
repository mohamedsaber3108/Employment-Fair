import { Link } from "@tanstack/react-router";
import {
  LayoutDashboard,
  CalendarRange,
  Building2,
  BarChart3,
  Settings,
  ScanLine,
} from "lucide-react";
import { UsamLogo } from "@/assets/logo/usam-logo";

const ADMIN_NAV = [
  { to: "/admin/overview", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/events", label: "Events", icon: CalendarRange },
  { to: "/admin/companies", label: "Companies", icon: Building2 },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

/** Dark admin sidebar — NEVER linked from PublicNavbar. */
export function AdminSidebar() {
  return (
    <aside
      className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-white/5 md:flex"
      style={{ background: "#0a1a19", color: "#e5e7eb" }}
    >
      <div className="flex h-16 items-center border-b border-white/10 px-6">
        <Link to="/admin/overview" className="flex items-center gap-2">
          <UsamLogo variant="white" className="h-6 w-auto" />
          <span className="ml-1 rounded bg-usam-gold/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-usam-gold">
            Ops
          </span>
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto p-3">
        {ADMIN_NAV.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            activeProps={{ className: "bg-white/10 text-white" }}
            inactiveProps={{
              className: "text-white/60 hover:bg-white/5 hover:text-white",
            }}
            className="mb-1 flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors"
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <Link
          to="/admin/login"
          className="flex items-center gap-2 rounded-md px-3 py-2 text-xs text-white/40 hover:bg-white/5 hover:text-white/80"
        >
          <ScanLine className="h-3.5 w-3.5" />
          Sign out
        </Link>
      </div>
    </aside>
  );
}
