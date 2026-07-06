import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  Users,
  Building2,
  CalendarRange,
  Activity,
  Plus,
  Download,
  ArrowRight,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { StatCard } from "@/components/data-display/StatCard";
import { useAdminStore } from "@/stores/useAdminStore";

export const Route = createFileRoute("/admin/overview")({
  head: () => ({ meta: [{ title: "Platform Overview — USAM" }] }),
  component: AdminOverview,
});

const YOY_DATA = [
  { year: "2022", attendance: 412 },
  { year: "2023", attendance: 786 },
  { year: "2024", attendance: 1102 },
  { year: "2025", attendance: 1543 },
];

function statusBadge(status: string) {
  const map: Record<string, string> = {
    live: "bg-red-100 text-red-700 ring-1 ring-red-200",
    published: "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200",
    ended: "bg-gray-200 text-gray-700",
    draft: "bg-amber-100 text-amber-800",
    archived: "bg-gray-100 text-gray-500",
  };
  return map[status] ?? "bg-gray-100 text-gray-600";
}

function AdminOverview() {
  const events = useAdminStore((s) => s.events);
  const companies = useAdminStore((s) => s.companies);

  const totals = useMemo(() => {
    const registered = events.reduce((sum, e) => sum + (e.stats.registered ?? 0), 0);
    const active = events.filter((e) => e.status === "live" || e.status === "published").length;
    return {
      registered,
      companies: companies.length,
      editions: events.length,
      active,
    };
  }, [events, companies]);

  return (
    <PageWrapper
      title="Platform Overview"
      description="Cross-edition KPIs and live event control."
      actions={
        <>
          <Link
            to="/admin/events"
            className="inline-flex items-center gap-1.5 rounded-md bg-usam-primary px-3.5 py-2 text-xs font-semibold text-white hover:brightness-110"
          >
            <Plus className="h-3.5 w-3.5" /> Create New Fair Edition
          </Link>
          <Link
            to="/admin/companies"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-white px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted"
          >
            <Building2 className="h-3.5 w-3.5" /> View All Companies
          </Link>
          <button className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold text-muted-foreground hover:bg-muted">
            <Download className="h-3.5 w-3.5" /> Export Report
          </button>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total Candidates" value={totals.registered.toLocaleString()} icon={Users} />
        <StatCard label="Total Companies" value={totals.companies} icon={Building2} />
        <StatCard label="Total Editions" value={totals.editions} icon={CalendarRange} />
        <StatCard label="Active Events" value={totals.active} icon={Activity} />
      </div>

      <div className="mt-6 rounded-card border border-border bg-card p-6">
        <h2 className="font-display text-lg font-semibold">Year-over-year attendance</h2>
        <p className="text-xs text-muted-foreground">Total candidate check-ins per edition.</p>
        <div className="mt-4 h-64">
          <ResponsiveContainer>
            <LineChart data={YOY_DATA} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="year" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip />
              <Line type="monotone" dataKey="attendance" stroke="#0a2d2b" strokeWidth={3} dot={{ r: 5, fill: "#c5a059" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">All editions</h2>
          <Link to="/admin/events" className="text-xs font-semibold text-usam-primary hover:underline">
            View all →
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => (
            <div key={e.id} className="rounded-card border border-border bg-card p-5">
              <div className="flex items-start justify-between">
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${statusBadge(e.status)}`}>
                  {e.status}
                </span>
                <CalendarRange className="h-4 w-4 text-muted-foreground" />
              </div>
              <h3 className="mt-3 line-clamp-2 font-display text-base font-semibold">{e.title}</h3>
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-base font-semibold text-foreground">{e.stats.registered.toLocaleString()}</div>
                  <div className="text-muted-foreground">Registered</div>
                </div>
                <div>
                  <div className="text-base font-semibold text-foreground">{e.stats.companies}</div>
                  <div className="text-muted-foreground">Booths</div>
                </div>
              </div>
              <Link
                to="/admin/events/$id"
                params={{ id: e.id }}
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-usam-primary hover:underline"
              >
                Manage Event <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}
