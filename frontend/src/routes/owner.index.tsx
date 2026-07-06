import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Users, Building2, CalendarRange, Briefcase, Activity,
  Plus, Flag, Heart, ArrowRight, Radio,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
} from "recharts";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { StatCard } from "@/components/data-display/StatCard";
import { useAdminStore } from "@/stores/useAdminStore";

export const Route = createFileRoute("/owner/")({
  head: () => ({ meta: [{ title: "USAM Platform — Owner" }] }),
  component: OwnerHome,
});

const REVENUE_TREND = [
  { m: "Jan", v: 42 }, { m: "Feb", v: 58 }, { m: "Mar", v: 71 },
  { m: "Apr", v: 65 }, { m: "May", v: 88 }, { m: "Jun", v: 102 },
  { m: "Jul", v: 96 }, { m: "Aug", v: 134 }, { m: "Sep", v: 158 },
  { m: "Oct", v: 142 }, { m: "Nov", v: 187 }, { m: "Dec", v: 210 },
];

function OwnerHome() {
  const events = useAdminStore((s) => s.events);
  const companies = useAdminStore((s) => s.companies);
  const liveEvents = events.filter((e) => e.status === "live");

  const totalUsers = events.reduce((sum, e) => sum + e.stats.registered, 0);
  const totalHires = 318;
  const mau = 4_812;

  return (
    <PageWrapper
      title="USAM Platform"
      description={new Date().toLocaleDateString("en-US", { dateStyle: "full" })}
      actions={
        <>
          <Link to="/owner/events" className="rounded-md bg-usam-primary px-3.5 py-2 text-xs font-semibold text-white"><Plus className="inline h-3 w-3 -mt-0.5" /> Create New Fair</Link>
          <Link to="/owner/users" className="rounded-md border border-border bg-white px-3.5 py-2 text-xs font-semibold">View All Users</Link>
          <Link to="/owner/features" className="rounded-md border border-border bg-white px-3.5 py-2 text-xs font-semibold">Feature Flags</Link>
          <Link to="/owner/health" className="rounded-md border border-border bg-white px-3.5 py-2 text-xs font-semibold">System Health</Link>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
        <StatCard label="Total Users" value={totalUsers.toLocaleString()} icon={Users} />
        <StatCard label="Active Companies" value={companies.length} icon={Building2} />
        <StatCard label="Events This Year" value={events.length} icon={CalendarRange} />
        <StatCard label="Total Hires Reported" value={totalHires} icon={Briefcase} />
        <StatCard label="Monthly Active Users" value={mau.toLocaleString()} icon={Activity} />
      </div>

      {liveEvents.length > 0 && (
        <div className="mt-6 rounded-card border border-red-200 bg-red-50 p-5">
          <div className="flex items-center gap-2 text-red-800">
            <Radio className="h-4 w-4 animate-pulse" />
            <span className="text-xs font-semibold uppercase tracking-wider">Live now</span>
          </div>
          {liveEvents.map((e) => (
            <div key={e.id} className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-display text-lg font-semibold">{e.title}</div>
                <div className="text-xs text-muted-foreground">
                  {e.stats.checkedIn.toLocaleString()} checked in · {e.stats.companies} booths · {e.stats.activeNow ?? "—"} online
                </div>
              </div>
              <Link to="/admin/events/$id" params={{ id: e.id }} className="rounded-md bg-red-700 px-3 py-2 text-xs font-semibold text-white">
                Manage Live Event
              </Link>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-card border border-border bg-card p-6 lg:col-span-2">
          <h2 className="font-display text-lg font-semibold">Revenue trend (YTD)</h2>
          <p className="text-xs text-muted-foreground">Monthly platform revenue · USD thousands</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer>
              <LineChart data={REVENUE_TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="m" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Line type="monotone" dataKey="v" stroke="#0a2d2b" strokeWidth={3} dot={{ r: 4, fill: "#c5a059" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-card border border-border bg-card p-6">
          <h3 className="font-display text-base font-semibold">Sponsor packages YTD</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {[
              { tier: "Platinum", count: 6, rev: "$420k" },
              { tier: "Premium", count: 14, rev: "$280k" },
              { tier: "Featured", count: 28, rev: "$140k" },
              { tier: "Basic", count: 47, rev: "$94k" },
            ].map((p) => (
              <li key={p.tier} className="flex items-center justify-between border-b border-border pb-2 last:border-0">
                <span className="font-medium">{p.tier}</span>
                <span className="text-xs text-muted-foreground">{p.count} sold · {p.rev}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-border pt-3 text-sm">
            <span className="text-muted-foreground">YTD revenue: </span>
            <span className="font-display text-xl font-semibold">$934k</span>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-card border border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold">Recent platform activity</h3>
          <Link to="/owner/users" className="text-xs font-semibold text-usam-primary hover:underline">
            All <ArrowRight className="inline h-3 w-3" />
          </Link>
        </div>
        <ul className="mt-4 divide-y divide-border">
          {Array.from({ length: 20 }).map((_, i) => {
            const items = [
              { i: Users, t: "New candidate registered", w: "Sara A. · KSU" },
              { i: Building2, t: "Company approved", w: "Aramco Digital · Premium" },
              { i: CalendarRange, t: "Event published", w: "USAM Jeddah 2026" },
              { i: Briefcase, t: "Offer marked accepted", w: "STC Pay · Backend Engineer" },
              { i: Flag, t: "Booth went live", w: "Tahaluf Digital" },
              { i: Heart, t: "5,000 CV drops milestone", w: "Spring 2026" },
            ];
            const it = items[i % items.length];
            return (
              <li key={i} className="flex items-center justify-between py-2.5 text-sm">
                <span className="flex items-center gap-2.5">
                  <it.i className="h-3.5 w-3.5 text-muted-foreground" />
                  <span><span className="font-medium">{it.t}</span> <span className="text-muted-foreground">· {it.w}</span></span>
                </span>
                <span className="text-xs text-muted-foreground">{(i + 1) * 3}m ago</span>
              </li>
            );
          })}
        </ul>
      </div>
    </PageWrapper>
  );
}
