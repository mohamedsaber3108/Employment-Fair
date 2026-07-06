import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageWrapper } from "@/components/layout/PageWrapper";

export const Route = createFileRoute("/owner/features")({
  head: () => ({ meta: [{ title: "Feature Flags — USAM Owner" }] }),
  component: OwnerFeatures,
});

interface Flag {
  key: string;
  name: string;
  description: string;
  roles: string;
  enabled: boolean;
  updated: string;
}

const SEED: Flag[] = [
  { key: "gamification_points", name: "Gamification points", description: "Award points for fair activities", roles: "candidates", enabled: true, updated: "Mar 2, 2026" },
  { key: "speed_networking", name: "Speed networking", description: "Speed networking sessions in lounge", roles: "candidates", enabled: true, updated: "Feb 28, 2026" },
  { key: "pre_fair_messaging", name: "Pre-fair messaging", description: "Allow employers to message candidates before fair", roles: "employers", enabled: true, updated: "Feb 14, 2026" },
  { key: "dark_mode", name: "Dark mode", description: "Dark mode toggle in settings", roles: "all roles", enabled: false, updated: "Jan 9, 2026" },
  { key: "public_profiles", name: "Public profiles", description: "Candidate public profile pages at /p/:username", roles: "candidates", enabled: false, updated: "Dec 1, 2025" },
  { key: "ai_concierge", name: "AI concierge", description: "Floating AI assistant during live fair", roles: "candidates", enabled: true, updated: "Mar 4, 2026" },
];

function OwnerFeatures() {
  const [flags, setFlags] = useState<Flag[]>(SEED);
  const [pending, setPending] = useState<string | null>(null);
  const [log, setLog] = useState<Array<{ key: string; from: boolean; at: string }>>([]);

  const confirmToggle = () => {
    if (!pending) return;
    setFlags((fs) =>
      fs.map((f) => {
        if (f.key !== pending) return f;
        setLog((l) => [{ key: f.name, from: f.enabled, at: new Date().toLocaleString() }, ...l].slice(0, 20));
        return { ...f, enabled: !f.enabled, updated: "just now" };
      })
    );
    setPending(null);
  };

  return (
    <PageWrapper title="Feature Flags" description="Toggle platform-wide capabilities. Changes affect all users immediately.">
      <div className="overflow-hidden rounded-card border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Feature</th>
              <th className="px-4 py-3 text-left">Description</th>
              <th className="px-4 py-3 text-left">Affects</th>
              <th className="px-4 py-3 text-left">Updated</th>
              <th className="px-4 py-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {flags.map((f) => (
              <tr key={f.key} className="border-t border-border">
                <td className="px-4 py-3 font-medium">{f.name}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{f.description}</td>
                <td className="px-4 py-3 text-xs">{f.roles}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{f.updated}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => setPending(f.key)}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${f.enabled ? "bg-emerald-600" : "bg-gray-300"}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${f.enabled ? "translate-x-4" : "translate-x-1"}`} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 rounded-card border border-border bg-card p-5">
        <h3 className="font-display text-base font-semibold">Change log</h3>
        <ul className="mt-3 space-y-2 text-sm">
          {log.length === 0 && <li className="text-xs text-muted-foreground">No changes yet this session.</li>}
          {log.map((l, i) => (
            <li key={i} className="flex justify-between border-b border-border pb-1.5 last:border-0">
              <span><span className="font-medium">{l.key}</span> turned {l.from ? "OFF" : "ON"}</span>
              <span className="text-xs text-muted-foreground">{l.at}</span>
            </li>
          ))}
        </ul>
      </div>

      {pending && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={() => setPending(null)}>
          <div className="w-full max-w-sm rounded-card bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-lg font-semibold">Confirm toggle?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              This affects all users immediately across the platform.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setPending(null)} className="rounded-md px-3 py-2 text-xs font-semibold">Cancel</button>
              <button onClick={confirmToggle} className="rounded-md bg-usam-primary px-3 py-2 text-xs font-semibold text-white">Yes, toggle</button>
            </div>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
