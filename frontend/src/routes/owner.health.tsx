import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";

export const Route = createFileRoute("/owner/health")({
  head: () => ({ meta: [{ title: "System Health — USAM Owner" }] }),
  component: OwnerHealth,
});

interface Service {
  name: string;
  status: "ok" | "warn" | "down";
  uptime: string;
  lastIncident: string;
}

const SERVICES: Service[] = [
  { name: "Auth", status: "ok", uptime: "99.99%", lastIncident: "82 days ago" },
  { name: "Database", status: "ok", uptime: "99.98%", lastIncident: "23 days ago" },
  { name: "Storage", status: "warn", uptime: "99.81%", lastIncident: "12 minutes ago" },
  { name: "Email", status: "ok", uptime: "99.95%", lastIncident: "5 days ago" },
  { name: "CDN", status: "ok", uptime: "100.00%", lastIncident: "—" },
];

const DOT: Record<Service["status"], string> = {
  ok: "bg-emerald-500",
  warn: "bg-amber-500",
  down: "bg-red-500",
};

const STATUS_LABEL: Record<Service["status"], string> = {
  ok: "Operational",
  warn: "Degraded",
  down: "Down",
};

function OwnerHealth() {
  const [tick, setTick] = useState(0);

  return (
    <PageWrapper
      title="System Health"
      description={`Last refreshed ${new Date().toLocaleTimeString()}`}
      actions={
        <button onClick={() => setTick((t) => t + 1)} className="inline-flex items-center gap-1 rounded-md bg-usam-primary px-3.5 py-2 text-xs font-semibold text-white">
          <RefreshCw className={`h-3 w-3 ${tick % 2 ? "animate-spin" : ""}`} /> Refresh status
        </button>
      }
    >
      <div className="rounded-card border border-border bg-card">
        <div className="border-b border-border px-5 py-3">
          <h3 className="font-display text-base font-semibold">Services</h3>
        </div>
        <ul className="divide-y divide-border">
          {SERVICES.map((s) => (
            <li key={s.name} className="flex items-center justify-between px-5 py-3">
              <div className="flex items-center gap-3">
                <span className={`h-2.5 w-2.5 rounded-full ${DOT[s.status]} ${s.status === "ok" ? "" : "animate-pulse"}`} />
                <div>
                  <div className="font-medium">{s.name}</div>
                  <div className="text-xs text-muted-foreground">{STATUS_LABEL[s.status]} · uptime {s.uptime}</div>
                </div>
              </div>
              <div className="text-xs text-muted-foreground">Last incident: {s.lastIncident}</div>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Metric label="Avg. page load" value="412 ms" delta="-8%" />
        <Metric label="API response time" value="87 ms" delta="+3%" />
        <Metric label="Error rate (24h)" value="0.12%" delta="-0.04%" />
      </div>

      <div className="mt-6 rounded-card border border-border bg-card">
        <div className="border-b border-border px-5 py-3">
          <h3 className="font-display text-base font-semibold">Recent errors (mock)</h3>
        </div>
        <ul className="divide-y divide-border text-xs font-mono">
          {[
            "12:42:11  [storage]  S3 408 timeout (region eu-west-1) — auto-retried",
            "11:08:33  [email]    SES throttle, queued 14 messages",
            "09:53:02  [auth]     refresh token rotation drift detected",
            "08:21:47  [api]      /v1/match/refresh 502 (1 event)",
          ].map((line, i) => (
            <li key={i} className="px-5 py-2.5 text-muted-foreground">{line}</li>
          ))}
        </ul>
      </div>
    </PageWrapper>
  );
}

function Metric({ label, value, delta }: { label: string; value: string; delta: string }) {
  const negative = delta.startsWith("-");
  return (
    <div className="rounded-card border border-border bg-card p-5">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-2 font-display text-2xl font-semibold">{value}</div>
      <div className={`mt-1 text-xs font-medium ${negative ? "text-emerald-600" : "text-amber-700"}`}>{delta} vs last 24h</div>
    </div>
  );
}
