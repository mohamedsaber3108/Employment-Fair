import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";

export const Route = createFileRoute("/owner/settings")({
  head: () => ({ meta: [{ title: "Platform Settings — USAM Owner" }] }),
  component: OwnerSettings,
});

function OwnerSettings() {
  const [walkin, setWalkin] = useState(true);
  const [verify, setVerify] = useState(true);
  const [reset, setReset] = useState(false);

  return (
    <PageWrapper title="Platform Settings" description="Global configuration applied across all events and roles.">
      <div className="space-y-6">
        <Section title="General">
          <Field label="Platform name" value="USAM" />
          <Field label="Tagline" value="Make a fair more than a fair." />
          <Field label="Support email" value="support@usam.io" />
          <Field label="Contact phone" value="+20 2 0000 0000" />
        </Section>

        <Section title="Registration controls">
          <Field label="Max candidates per fair" value="3000" type="number" />
          <Toggle label="Allow walk-in registration" enabled={walkin} onChange={setWalkin} />
          <Toggle label="Require email verification" enabled={verify} onChange={setVerify} />
        </Section>

        <Section title="Communication">
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Default notification email template</label>
            <pre className="rounded-md border border-border bg-muted/30 p-3 text-xs">{`Hi {{firstName}},

Just a quick reminder about {{eventName}} — your fair starts in {{hours}} hours.

— USAM Team`}</pre>
          </div>
          <Field label="SMS gateway endpoint" value="" placeholder="Mock — not configured" />
        </Section>

        <Section title="API integrations">
          <div className="rounded-md border border-dashed border-border bg-muted/20 p-6 text-center text-xs text-muted-foreground">
            API integrations will be configured here when backend is connected.
          </div>
        </Section>

        <div className="rounded-card border border-red-200 bg-red-50 p-5">
          <div className="flex items-center gap-2 text-red-800">
            <AlertTriangle className="h-4 w-4" />
            <h3 className="font-display text-base font-semibold">Danger zone</h3>
          </div>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button onClick={() => setReset(true)} className="rounded-md border border-red-300 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100">
              <RefreshCw className="inline h-3 w-3 -mt-0.5 mr-1" /> Reset all mock data
            </button>
            <button className="rounded-md border border-red-300 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100">
              Export complete platform data
            </button>
          </div>
        </div>
      </div>

      {reset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={() => setReset(false)}>
          <div className="w-full max-w-sm rounded-card bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-lg font-semibold">Reset all mock data?</h3>
            <p className="mt-2 text-sm text-muted-foreground">Reloads seed data from data files. Any session changes will be lost.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setReset(false)} className="rounded-md px-3 py-2 text-xs font-semibold">Cancel</button>
              <button onClick={() => { setReset(false); window.location.reload(); }} className="rounded-md bg-red-600 px-3 py-2 text-xs font-semibold text-white">Reset & reload</button>
            </div>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-card border border-border bg-card p-6">
      <h3 className="font-display text-base font-semibold">{title}</h3>
      <div className="mt-4 space-y-3">{children}</div>
    </div>
  );
}

function Field({ label, value, type = "text", placeholder }: { label: string; value: string; type?: string; placeholder?: string }) {
  const [v, setV] = useState(value);
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
      <input type={type} value={v} onChange={(e) => setV(e.target.value)} placeholder={placeholder} className="w-full rounded-md border border-border px-3 py-2 text-sm" />
    </label>
  );
}

function Toggle({ label, enabled, onChange }: { label: string; enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm">{label}</span>
      <button onClick={() => onChange(!enabled)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${enabled ? "bg-emerald-600" : "bg-gray-300"}`}>
        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${enabled ? "translate-x-4" : "translate-x-1"}`} />
      </button>
    </div>
  );
}
