import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Eye, Users, FileText, Calendar, ClipboardCheck, Percent, Download } from "lucide-react";
import { useEmployerStore, ALL_JOBS } from "@/stores/useEmployerStore";
import { useEventStore } from "@/stores/useEventStore";
import { MOCK_CANDIDATES } from "@/data/candidates";
import { StatCard } from "@/components/data-display/StatCard";
import { UsamButton } from "@/components/usam/UsamButton";
import { useUIStore } from "@/stores/useUIStore";

export const Route = createFileRoute("/employer/analytics")({
  head: () => ({ meta: [{ title: "Analytics — USAM" }] }),
  component: AnalyticsPage,
});

const COLORS = ["#0a2d2b", "#1f6b66", "#c5a059", "#d4b878", "#3a8a83", "#5fae a7", "#8d6d3f", "#1b4d4a"];

function AnalyticsPage() {
  const { leads, meetings, shortlist, offers, analytics, activeCompanyId } = useEmployerStore();
  const event = useEventStore((s) => s.currentEvent());
  const addToast = useUIStore((s) => s.addToast);
  const myJobs = ALL_JOBS.filter((j) => j.companyId === activeCompanyId);

  const visitsByHour = useMemo(
    () => Array.from({ length: 9 }).map((_, i) => ({
      hour: `${9 + i}:00`,
      visits: 5 + Math.round(Math.random() * 30) + (i === 3 || i === 6 ? 15 : 0),
    })),
    [],
  );

  const appsByPosition = useMemo(
    () => myJobs.slice(0, 6).map((j) => ({ name: j.title.split(" ")[0], apps: j.applicationsCount })),
    [myJobs],
  );

  const visitorsByUniv = useMemo(() => {
    const counts: Record<string, number> = {};
    MOCK_CANDIDATES.forEach((c) => (counts[c.university] = (counts[c.university] ?? 0) + 1));
    return Object.entries(counts).slice(0, 8).map(([name, value]) => ({ name, value }));
  }, []);

  const meetingsByDay = useMemo(() => {
    const start = new Date(event.startDate);
    return Array.from({ length: 3 }).map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return {
        day: d.toLocaleDateString(undefined, { weekday: "short" }),
        meetings: meetings.filter((m) => new Date(m.slot).toDateString() === d.toDateString()).length || 3 + i,
      };
    });
  }, [event, meetings]);

  const funnel = [
    { stage: "Booth visits", value: 320 },
    { stage: "CV received", value: leads.length + 18 },
    { stage: "Meeting", value: meetings.length + 6 },
    { stage: "Interview", value: shortlist.length + 2 },
    { stage: "Offer", value: offers.length + 1 },
  ];
  const fairAvg = [180, 60, 28, 12, 4];

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold">Analytics</h1>
          <p className="text-sm text-muted-foreground">Booth performance vs fair average.</p>
        </div>
        <UsamButton variant="secondary" leftIcon={Download} onClick={() => addToast({ title: "Report download started", variant: "info" })}>
          Download report
        </UsamButton>
      </header>

      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Booth visits" value="320" icon={Eye} />
        <StatCard label="Unique visitors" value="248" icon={Users} />
        <StatCard label="CVs received" value={leads.length + 18} icon={FileText} />
        <StatCard label="Meetings" value={meetings.length + 6} icon={Calendar} />
        <StatCard label="Applications" value={analytics.cvDrops + shortlist.length} icon={ClipboardCheck} />
        <StatCard label="Conversion" value="8.4%" icon={Percent} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Booth visits by hour">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={visitsByHour}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="visits" stroke="#0a2d2b" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Applications by position">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={appsByPosition}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="apps" fill="#c5a059" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Visitors by university">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={visitorsByUniv} dataKey="value" nameKey="name" outerRadius={80} innerRadius={42}>
                {visitorsByUniv.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Meetings by day">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={meetingsByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="meetings" fill="#0a2d2b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Conversion funnel">
        <div className="space-y-2">
          {funnel.map((f, i) => {
            const max = funnel[0].value;
            const pct = Math.round((f.value / max) * 100);
            const avgPct = Math.round((fairAvg[i] / fairAvg[0]) * 100);
            return (
              <div key={f.stage}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">{f.stage}</span>
                  <span className="text-muted-foreground">
                    {f.value} <span className="ml-2 text-usam-primary">vs avg {fairAvg[i]}</span>
                  </span>
                </div>
                <div className="relative mt-1 h-6 overflow-hidden rounded bg-muted/40">
                  <div className="absolute inset-y-0 left-0 bg-usam-gold/40" style={{ width: `${avgPct}%` }} />
                  <div className="absolute inset-y-0 left-0 bg-usam-primary" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </ChartCard>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-card border border-border bg-card p-5">
      <h3 className="mb-3 font-display text-sm font-semibold">{title}</h3>
      {children}
    </div>
  );
}
