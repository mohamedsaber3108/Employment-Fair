import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Edit3,
  Copy,
  Download,
  AlertCircle,
  Building2,
  Calendar,
  Users,
  Radio,
  Megaphone,
  BarChart3,
  ScanLine,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import { useAdminStore } from "@/stores/useAdminStore";
import { StatCard } from "@/components/data-display/StatCard";
import type { EventStatus } from "@/types";

export const Route = createFileRoute("/admin/events/$id")({
  head: () => ({ meta: [{ title: "Event Control — USAM Admin" }] }),
  component: AdminEventControl,
});

type Tab =
  | "overview"
  | "companies"
  | "sessions"
  | "registrations"
  | "checkin"
  | "analytics"
  | "announcements";

const TABS: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "overview", label: "Overview", icon: Radio },
  { id: "companies", label: "Companies", icon: Building2 },
  { id: "sessions", label: "Sessions", icon: Calendar },
  { id: "registrations", label: "Registrations", icon: Users },
  { id: "checkin", label: "Check-in", icon: ScanLine },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "announcements", label: "Announcements", icon: Megaphone },
];

const STATUS_BADGE: Record<EventStatus, string> = {
  live: "bg-red-100 text-red-700",
  published: "bg-emerald-100 text-emerald-700",
  ended: "bg-gray-200 text-gray-700",
  draft: "bg-amber-100 text-amber-800",
  archived: "bg-gray-100 text-gray-500",
};

const STATUS_ACTION: Record<EventStatus, { label: string; next: EventStatus } | null> = {
  draft: { label: "Publish Fair", next: "published" },
  published: { label: "Open Fair (Go Live)", next: "live" },
  live: { label: "Close Fair", next: "ended" },
  ended: { label: "Archive", next: "archived" },
  archived: null,
};

function AdminEventControl() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const event = useAdminStore((s) => s.events.find((e) => e.id === id));
  const updateStatus = useAdminStore((s) => s.updateEventStatus);
  const [tab, setTab] = useState<Tab>("overview");

  if (!event) {
    return (
      <div className="p-10">
        <p className="text-sm text-muted-foreground">Event not found.</p>
        <Link to="/admin/events" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-usam-primary">
          <ArrowLeft className="h-3 w-3" /> Back to events
        </Link>
      </div>
    );
  }

  const action = STATUS_ACTION[event.status];

  return (
    <div className="bg-[#f5f6f5] pb-12">
      <div className="border-b border-border bg-white">
        <div className="mx-auto max-w-7xl px-6 py-5">
          <Link to="/admin/events" className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3 w-3" /> All events
          </Link>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h1 className="font-display text-2xl font-semibold">{event.title}</h1>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${STATUS_BADGE[event.status]}`}>
                {event.status}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {action && (
                <button
                  onClick={() => updateStatus(event.id, action.next)}
                  className="rounded-md bg-usam-primary px-3.5 py-2 text-xs font-semibold text-white hover:brightness-110"
                >
                  {action.label}
                </button>
              )}
              <button className="inline-flex items-center gap-1 rounded-md border border-border bg-white px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted">
                <Edit3 className="h-3 w-3" /> Edit Details
              </button>
              <button className="inline-flex items-center gap-1 rounded-md border border-border bg-white px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted">
                <Copy className="h-3 w-3" /> Clone as New Edition
              </button>
              <button className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-xs font-semibold text-muted-foreground hover:bg-muted">
                <Download className="h-3 w-3" /> Export Full Report
              </button>
            </div>
          </div>

          <nav className="-mb-px mt-5 flex flex-wrap gap-1 border-b border-border">
            {TABS.map((t) => {
              const active = tab === t.id;
              if (t.id === "checkin") {
                return (
                  <button
                    key={t.id}
                    onClick={() => navigate({ to: "/admin/events/$id/checkin", params: { id: event.id } })}
                    className="flex items-center gap-1.5 border-b-2 border-transparent px-3 py-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
                  >
                    <t.icon className="h-3.5 w-3.5" /> {t.label}
                  </button>
                );
              }
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-usam-primary text-usam-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <t.icon className="h-3.5 w-3.5" /> {t.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-6">
        {tab === "overview" && <OverviewTab eventId={event.id} />}
        {tab === "companies" && <CompaniesTab />}
        {tab === "sessions" && <SessionsTab eventId={event.id} />}
        {tab === "registrations" && <RegistrationsTab />}
        {tab === "analytics" && <AnalyticsTab />}
        {tab === "announcements" && <AnnouncementsTab eventId={event.id} />}
      </div>
    </div>
  );
}

// ---------- OVERVIEW ----------
function OverviewTab({ eventId }: { eventId: string }) {
  const liveStats = useAdminStore((s) => s.liveStats);
  const update = useAdminStore((s) => s.updateLiveStats);
  const event = useAdminStore((s) => s.events.find((e) => e.id === eventId)!);

  useEffect(() => {
    const t = setInterval(update, 30_000);
    return () => clearInterval(t);
  }, [update]);

  const activity = useMemo(
    () => Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      who: ["Sara A.", "Khalid M.", "Reem T.", "Ahmed S.", "Layla N."][i % 5],
      what: [
        "checked in at main entrance",
        "applied to Software Engineer @ Tahaluf",
        "joined session 'AI in Hiring'",
        "dropped CV at Aramco Digital booth",
        "booked a meeting with STC Pay",
      ][i % 5],
      mins: i * 2 + 1,
    })),
    [],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard label="Registered" value={event.stats.registered.toLocaleString()} />
          <StatCard label="Checked in today" value={event.stats.checkedIn.toLocaleString()} />
          <StatCard label="Active booths" value={event.stats.companies} />
          <StatCard label="Live sessions" value={3} />
          <StatCard label="Meetings happening" value={liveStats.meetingsHappening} />
          <StatCard label="Online right now" value={liveStats.activeNow} />
        </div>

        <div className="rounded-card border border-border bg-card p-6">
          <h2 className="font-display text-lg font-semibold">Activity timeline</h2>
          <p className="text-xs text-muted-foreground">Last 20 platform actions.</p>
          <ul className="mt-4 divide-y divide-border">
            {activity.map((a) => (
              <li key={a.id} className="flex items-center justify-between py-2.5 text-sm">
                <span><span className="font-medium">{a.who}</span> <span className="text-muted-foreground">{a.what}</span></span>
                <span className="text-xs text-muted-foreground">{a.mins}m ago</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <aside className="space-y-3">
        <div className="rounded-card border border-border bg-card p-5">
          <h3 className="font-display text-sm font-semibold">Alerts</h3>
          <ul className="mt-3 space-y-3">
            {[
              "3 companies have not completed booth setup",
              "Session 'Product Workshop' starts in 22 minutes",
              "18 company applications awaiting review",
            ].map((msg) => (
              <li key={msg} className="flex gap-2 rounded-md bg-amber-50 p-3 text-xs text-amber-900">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{msg}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}

// ---------- COMPANIES ----------
function CompaniesTab() {
  const companies = useAdminStore((s) => s.companies);
  const approve = useAdminStore((s) => s.approveCompany);
  const reject = useAdminStore((s) => s.rejectCompany);
  const [sub, setSub] = useState<"active" | "applications" | "rejected">("active");
  const [selected, setSelected] = useState<string | null>(null);

  const applications = companies.slice(0, 4);
  const active = companies;

  return (
    <div>
      <div className="mb-4 inline-flex rounded-md bg-muted p-1 text-xs font-semibold">
        {(["active", "applications", "rejected"] as const).map((k) => (
          <button
            key={k}
            onClick={() => setSub(k)}
            className={`rounded px-3 py-1.5 capitalize transition-colors ${sub === k ? "bg-white text-foreground shadow-sm" : "text-muted-foreground"}`}
          >
            {k}
            {k === "applications" && <span className="ml-1.5 rounded-full bg-usam-gold/20 px-1.5 py-0.5 text-[9px] text-usam-gold">{applications.length}</span>}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-card border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Company</th>
              <th className="px-4 py-3 text-left">Industry</th>
              <th className="px-4 py-3 text-left">Tier</th>
              <th className="px-4 py-3 text-left">{sub === "applications" ? "Submitted" : "Booth"}</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {(sub === "active" ? active : sub === "applications" ? applications : []).map((c) => (
              <tr
                key={c.id}
                className="cursor-pointer border-t border-border hover:bg-muted/30"
                onClick={() => sub === "applications" && setSelected(c.id)}
              >
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{c.industry}</td>
                <td className="px-4 py-3 capitalize">{c.tier}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {sub === "applications" ? "2 days ago" : "Ready"}
                </td>
                <td className="px-4 py-3 text-right text-xs">
                  {sub === "active" ? <button className="text-usam-primary hover:underline">View Booth</button> : <span className="text-muted-foreground">→</span>}
                </td>
              </tr>
            ))}
            {sub === "rejected" && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-muted-foreground">No rejected applications.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={() => setSelected(null)}>
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            {(() => {
              const c = companies.find((x) => x.id === selected)!;
              return (
                <>
                  <h3 className="font-display text-xl font-semibold">{c.name}</h3>
                  <p className="text-xs text-muted-foreground">{c.industry} · requested {c.tier}</p>
                  <p className="mt-4 text-sm">{c.description}</p>

                  <label className="mt-6 block">
                    <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Internal notes</span>
                    <textarea className="w-full rounded-md border border-border p-2 text-sm" rows={3} placeholder="Organizer-only notes…" />
                  </label>

                  <div className="mt-6 flex flex-col gap-2">
                    <button
                      onClick={() => { approve(c.id, c.tier); setSelected(null); }}
                      className="rounded-md bg-usam-primary px-3 py-2 text-xs font-semibold text-white"
                    >
                      Approve + Assign Booth Tier
                    </button>
                    <button className="rounded-md border border-border px-3 py-2 text-xs font-semibold">
                      Request More Info
                    </button>
                    <button
                      onClick={() => { reject(c.id); setSelected(null); }}
                      className="rounded-md px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      Reject
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- SESSIONS ----------
function SessionsTab({ eventId }: { eventId: string }) {
  const sessions = useAdminStore((s) => s.sessions).filter((s) => s.eventId === eventId);
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">Session timeline</h2>
        <button className="rounded-md bg-usam-primary px-3 py-2 text-xs font-semibold text-white">+ Add Session</button>
      </div>
      <div className="space-y-2">
        {sessions.map((s) => {
          const cap = s.capacity ?? 100;
          const reg = s.registered ?? Math.floor(cap * 0.6);
          const ratio = reg / cap;
          return (
            <div key={s.id} className="flex items-center justify-between rounded-card border border-border bg-card p-4">
              <div>
                <div className="font-medium">{s.title}</div>
                <div className="text-xs text-muted-foreground capitalize">
                  {s.type} · {new Date(s.startAt).toLocaleString()}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-xs">
                  <div className="font-semibold">{reg}/{cap}</div>
                  <div className={ratio > 0.8 ? "text-red-600" : "text-muted-foreground"}>
                    {ratio > 0.8 ? "Near capacity" : "Available"}
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-700">
                  Scheduled
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------- REGISTRATIONS ----------
function RegistrationsTab() {
  const [q, setQ] = useState("");
  const rows = useMemo(
    () => Array.from({ length: 18 }).map((_, i) => ({
      id: `r_${i}`,
      name: ["Sara Ali", "Khalid Mohammed", "Reem Turki", "Ahmed Saleh", "Layla Nasser", "Yousef Khan"][i % 6] + ` ${i + 1}`,
      university: ["KAUST", "KSU", "PNU", "KFUPM", "AUC"][i % 5],
      registered: new Date(Date.now() - i * 86_400_000).toLocaleDateString(),
      checkedIn: i % 3 === 0,
      meetings: i % 4,
      apps: i % 5,
    })),
    [],
  );
  const filtered = rows.filter((r) => r.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name…"
          className="rounded-md border border-border px-3 py-2 text-sm"
        />
        <select className="rounded-md border border-border bg-white px-2 py-2 text-xs"><option>All universities</option></select>
        <select className="rounded-md border border-border bg-white px-2 py-2 text-xs"><option>Any status</option><option>Checked in</option><option>Not checked in</option></select>
        <div className="ml-auto flex gap-2">
          <button className="rounded-md border border-border bg-white px-3 py-2 text-xs font-semibold">Send Reminder</button>
          <button className="rounded-md bg-usam-primary px-3 py-2 text-xs font-semibold text-white">Download CSV</button>
        </div>
      </div>

      <div className="overflow-hidden rounded-card border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">University</th>
              <th className="px-4 py-3 text-left">Registered</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Meetings</th>
              <th className="px-4 py-3 text-right">Apps</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className="border-t border-border hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{r.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{r.university}</td>
                <td className="px-4 py-3 text-muted-foreground">{r.registered}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${r.checkedIn ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>
                    {r.checkedIn ? "Checked in" : "Not yet"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">{r.meetings}</td>
                <td className="px-4 py-3 text-right">{r.apps}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------- ANALYTICS ----------
function AnalyticsTab() {
  const funnel = [
    { name: "Registered", v: 1247 },
    { name: "Verified", v: 1102 },
    { name: "Checked in", v: 832 },
    { name: "Attended session", v: 612 },
    { name: "Had meeting", v: 318 },
    { name: "Applied", v: 487 },
  ];
  const daily = Array.from({ length: 14 }).map((_, i) => ({
    day: `D${i + 1}`, regs: 30 + Math.round(Math.random() * 80),
  }));
  const unis = [
    { name: "KSU", v: 287 }, { name: "KAUST", v: 211 }, { name: "PNU", v: 198 },
    { name: "KFUPM", v: 176 }, { name: "AUC", v: 142 }, { name: "Effat", v: 98 },
    { name: "Alfaisal", v: 76 }, { name: "PMU", v: 59 },
  ];
  const majors = [
    { name: "CS", v: 412 }, { name: "Business", v: 287 }, { name: "Eng.", v: 256 },
    { name: "Design", v: 142 }, { name: "Marketing", v: 98 }, { name: "Data", v: 142 },
  ];
  const COLORS = ["#0a2d2b", "#c5a059", "#0c5b58", "#7d2bff", "#0ea5e9", "#f97316"];

  return (
    <div className="space-y-6">
      <div className="rounded-card border border-border bg-card p-6">
        <h3 className="font-display text-base font-semibold">Registration funnel</h3>
        <div className="mt-4 space-y-2">
          {funnel.map((f, i) => {
            const pct = (f.v / funnel[0].v) * 100;
            return (
              <div key={f.name} className="flex items-center gap-3">
                <span className="w-32 text-xs">{f.name}</span>
                <div className="h-7 flex-1 overflow-hidden rounded bg-muted">
                  <div className="flex h-full items-center justify-end pr-2 text-[10px] font-semibold text-white" style={{ width: `${pct}%`, background: COLORS[i] }}>
                    {f.v.toLocaleString()}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartBox title="Registrations over time">
          <ResponsiveContainer>
            <AreaChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="day" fontSize={11} />
              <YAxis fontSize={11} />
              <Tooltip />
              <Area type="monotone" dataKey="regs" stroke="#0a2d2b" fill="#0a2d2b" fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartBox>

        <ChartBox title="Top universities">
          <ResponsiveContainer>
            <BarChart data={unis}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" fontSize={11} />
              <YAxis fontSize={11} />
              <Tooltip />
              <Bar dataKey="v" fill="#c5a059" />
            </BarChart>
          </ResponsiveContainer>
        </ChartBox>

        <ChartBox title="By major">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={majors} dataKey="v" nameKey="name" innerRadius={50} outerRadius={80}>
                {majors.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartBox>

        <ChartBox title="Booth visits by hour">
          <ResponsiveContainer>
            <LineChart data={Array.from({ length: 9 }).map((_, i) => ({ h: `${9+i}:00`, v: 80 + Math.round(Math.random()*200) }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="h" fontSize={11} />
              <YAxis fontSize={11} />
              <Tooltip />
              <Line type="monotone" dataKey="v" stroke="#0a2d2b" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </ChartBox>
      </div>

      <div className="rounded-card border border-border bg-card p-6">
        <h3 className="font-display text-base font-semibold">Sponsor ROI</h3>
        <ul className="mt-3 space-y-2 text-sm">
          {[
            { co: "Tahaluf Digital", tier: "Platinum", v: 847, cv: 67, m: 23 },
            { co: "Aramco Digital", tier: "Premium", v: 612, cv: 41, m: 18 },
            { co: "STC Pay", tier: "Featured", v: 433, cv: 28, m: 11 },
          ].map((r) => (
            <li key={r.co} className="flex items-center justify-between border-b border-border py-2 last:border-0">
              <span><span className="font-medium">{r.co}</span> <span className="text-xs text-muted-foreground">({r.tier})</span></span>
              <span className="text-xs text-muted-foreground">{r.v} visits · {r.cv} CVs · {r.m} meetings</span>
            </li>
          ))}
        </ul>
        <button className="mt-4 rounded-md bg-usam-primary px-3 py-2 text-xs font-semibold text-white">
          Download Full Report
        </button>
      </div>
    </div>
  );
}

function ChartBox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-card border border-border bg-card p-5">
      <h3 className="font-display text-sm font-semibold">{title}</h3>
      <div className="mt-3 h-56">{children}</div>
    </div>
  );
}

// ---------- ANNOUNCEMENTS ----------
function AnnouncementsTab({ eventId }: { eventId: string }) {
  const publish = useAdminStore((s) => s.publishAnnouncement);
  const announcements = useAdminStore((s) => s.announcements);
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<"all" | "candidates" | "employers">("all");

  const send = () => {
    if (!body.trim()) return;
    publish({ eventId, body, audience });
    setBody("");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="rounded-card border border-border bg-card p-6">
        <h3 className="font-display text-base font-semibold">Compose announcement</h3>
        <div className="mt-4 space-y-3">
          <input className="w-full rounded-md border border-border px-3 py-2 text-sm" placeholder="Title" />
          <textarea
            className="w-full rounded-md border border-border px-3 py-2 text-sm"
            rows={4}
            placeholder="Body…"
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <div className="grid grid-cols-3 gap-3 text-xs">
            <select className="rounded-md border border-border bg-white px-2 py-2"><option>Info</option><option>Alert</option><option>Session Reminder</option><option>Sponsor Message</option></select>
            <select value={audience} onChange={(e) => setAudience(e.target.value as typeof audience)} className="rounded-md border border-border bg-white px-2 py-2">
              <option value="all">All attendees</option>
              <option value="candidates">Students only</option>
              <option value="employers">Employers only</option>
            </select>
            <select className="rounded-md border border-border bg-white px-2 py-2"><option>In Fair Hub ticker</option><option>As push</option><option>Both</option></select>
          </div>
          <div className="flex justify-end gap-2">
            <button className="rounded-md border border-border px-3 py-2 text-xs">Schedule</button>
            <button onClick={send} className="rounded-md bg-usam-primary px-3 py-2 text-xs font-semibold text-white">Send Now</button>
          </div>
        </div>
      </div>

      <div className="rounded-card border border-border bg-card p-5">
        <h3 className="font-display text-sm font-semibold">History</h3>
        <ul className="mt-3 space-y-3 text-sm">
          {announcements.length === 0 && (
            <li className="text-xs text-muted-foreground">No announcements yet.</li>
          )}
          {announcements.map((a) => (
            <li key={a.id} className="border-b border-border pb-2 last:border-0">
              <div>{a.body}</div>
              <div className="text-[11px] text-muted-foreground">{new Date(a.at).toLocaleString()} · {a.audience}</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
