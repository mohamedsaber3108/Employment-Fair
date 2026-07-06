import { type ComponentType } from "react";
import { Link } from "@tanstack/react-router";
import {
  LayoutGrid,
  Compass,
  Map,
  CalendarClock,
  UserRound,
  Home,
  Radio,
  Store,
  Briefcase,
  Search,
  Star,
  FileText,
  Calendar,
  MessageSquare,
  ClipboardList,
  BarChart2,
  UserCog,
  Settings,
  type LucideProps,
} from "lucide-react";
import { UsamLogo } from "@/assets/logo/usam-logo";
import { useEventStore } from "@/stores/useEventStore";
import { useEmployerStore } from "@/stores/useEmployerStore";
import { cn } from "@/lib/utils";

interface NavItem {
  to: string;
  label: string;
  icon: ComponentType<LucideProps>;
  badge?: number;
  hidden?: boolean;
  exact?: boolean;
}

interface NavGroup {
  label?: string;
  items: NavItem[];
}

/** Candidate sidebar — exactly 5 top-level groups per platform rule #4. */
const CANDIDATE_NAV: NavItem[] = [
  { to: "/candidate", label: "Overview", icon: LayoutGrid, exact: true },
  { to: "/candidate/discover", label: "Discover", icon: Compass },
  { to: "/candidate/journey", label: "My Journey", icon: Map },
  { to: "/candidate/schedule", label: "Schedule", icon: CalendarClock },
  { to: "/candidate/profile", label: "Profile", icon: UserRound },
];

function useEmployerGroups(): NavGroup[] {
  const isLive = useEventStore((s) => s.isLive());
  const { leads, meetings } = useEmployerStore();
  const unreviewedCVs = leads.filter((l) => l.status === "new").length;
  const pendingMeetings = meetings.filter((m) => m.status === "requested" || m.status === "confirmed").length;
  const unreadMsgs = 0;

  return [
    {
      label: "TODAY",
      items: [
        { to: "/employer", label: "Overview", icon: Home, exact: true },
        { to: "/employer/booth/live", label: "Live Booth", icon: Radio, hidden: !isLive },
      ],
    },
    {
      label: "BOOTH",
      items: [
        { to: "/employer/booth", label: "Setup", icon: Store, exact: true },
        { to: "/employer/talent/positions", label: "Manage Roles", icon: Briefcase },
      ],
    },
    {
      label: "TALENT",
      items: [
        { to: "/employer/talent/candidates", label: "Browse Candidates", icon: Search },
        { to: "/employer/talent/shortlist", label: "Shortlist", icon: Star },
        { to: "/employer/talent/leads", label: "Received CVs", icon: FileText, badge: unreviewedCVs },
      ],
    },
    {
      label: "PIPELINE",
      items: [
        { to: "/employer/operations/meetings", label: "Meetings", icon: Calendar, badge: pendingMeetings },
        { to: "/employer/operations/messages", label: "Messages", icon: MessageSquare, badge: unreadMsgs },
        { to: "/employer/operations/interviews", label: "Interviews", icon: ClipboardList },
      ],
    },
    {
      label: "BUSINESS",
      items: [
        { to: "/employer/analytics", label: "Analytics", icon: BarChart2 },
        { to: "/employer/operations/team", label: "Team", icon: UserCog },
        { to: "/employer/settings", label: "Settings", icon: Settings },
      ],
    },
  ];
}

export function DashboardSidebar({ role }: { role: "candidate" | "employer" }) {
  const employerGroups = useEmployerGroups();
  const groups: NavGroup[] =
    role === "candidate" ? [{ items: CANDIDATE_NAV }] : employerGroups;

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-card md:flex">
      <div className="flex h-16 items-center border-b border-border px-6">
        <Link to="/" className="flex items-center gap-2">
          <UsamLogo className="h-6 w-auto" />
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto p-3">
        {groups.map((group, gi) => (
          <div key={gi} className="mb-4">
            {group.label && (
              <p className="usam-section-label mb-2 px-3 text-[10px] font-semibold tracking-wider text-muted-foreground">
                {group.label}
              </p>
            )}
            {group.items
              .filter((i) => !i.hidden)
              .map(({ to, label, icon: Icon, badge, exact }) => (
                <Link
                  key={to}
                  to={to}
                  activeOptions={{ exact: exact ?? false }}
                  activeProps={{
                    className:
                      "usam-sidebar-active-border bg-usam-primary text-white hover:bg-usam-primary-hover",
                  }}
                  inactiveProps={{ className: "text-foreground hover:bg-muted" }}
                  className={cn(
                    "mb-1 flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span className="flex-1">{label}</span>
                  {badge && badge > 0 ? (
                    <span className="ml-auto inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-usam-gold px-1.5 text-[10px] font-semibold text-usam-primary">
                      {badge}
                    </span>
                  ) : null}
                </Link>
              ))}
          </div>
        ))}
      </nav>
      <div className="border-t border-border p-4 text-xs text-muted-foreground">
        {role === "candidate" ? "Candidate workspace" : "Employer workspace"}
      </div>
    </aside>
  );
}
