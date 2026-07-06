import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, ArrowRight, X } from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { useAdminStore } from "@/stores/useAdminStore";

export const Route = createFileRoute("/admin/events")({
  head: () => ({ meta: [{ title: "Events — USAM Admin" }] }),
  component: AdminEventsList,
});

const STATUS_COLORS: Record<string, string> = {
  live: "bg-red-100 text-red-700",
  published: "bg-emerald-100 text-emerald-700",
  ended: "bg-gray-200 text-gray-700",
  draft: "bg-amber-100 text-amber-800",
  archived: "bg-gray-100 text-gray-500",
};

function AdminEventsList() {
  const events = useAdminStore((s) => s.events);
  const createEvent = useAdminStore((s) => s.createEvent);
  const cloneEvent = useAdminStore((s) => s.cloneEvent);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState({
    title: "",
    edition: 6,
    startDate: "",
    endDate: "",
    location: "",
    type: "hybrid" as "virtual" | "hybrid" | "in-person",
    accent: "#0a2d2b",
    capacity: 1500,
    regOpen: "",
    regClose: "",
    cloneFrom: "",
  });

  const set = <K extends keyof typeof draft>(k: K, v: (typeof draft)[K]) =>
    setDraft((d) => ({ ...d, [k]: v }));

  const onCreate = () => {
    if (draft.cloneFrom) {
      cloneEvent(draft.cloneFrom);
    } else {
      createEvent({
        title: draft.title || "Untitled Edition",
        startDate: draft.startDate || new Date().toISOString(),
        endDate: draft.endDate || new Date().toISOString(),
        location: draft.location,
        branding: { cover: "", accentColor: draft.accent },
      });
    }
    setOpen(false);
    setStep(1);
    setDraft({ ...draft, title: "", cloneFrom: "" });
  };

  return (
    <PageWrapper
      title="Events"
      description="All editions across the platform."
      actions={
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-md bg-usam-primary px-3.5 py-2 text-xs font-semibold text-white hover:brightness-110"
        >
          <Plus className="h-3.5 w-3.5" /> Create New Fair Edition
        </button>
      }
    >
      <div className="overflow-hidden rounded-card border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Edition</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Dates</th>
              <th className="px-4 py-3 text-right">Registered</th>
              <th className="px-4 py-3 text-right">Companies</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id} className="border-t border-border">
                <td className="px-4 py-3 font-medium">{e.title}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${STATUS_COLORS[e.status]}`}>
                    {e.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {new Date(e.startDate).toLocaleDateString()} → {new Date(e.endDate).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-right">{e.stats.registered.toLocaleString()}</td>
                <td className="px-4 py-3 text-right">{e.stats.companies}</td>
                <td className="px-4 py-3 text-right">
                  <Link
                    to="/admin/events/$id"
                    params={{ id: e.id }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-usam-primary hover:underline"
                  >
                    Manage <ArrowRight className="h-3 w-3" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-xl rounded-card bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">
                Create Fair Edition · Step {step} of 4
              </h3>
              <button onClick={() => setOpen(false)}>
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>

            <div className="mt-2 flex gap-1">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`h-1 flex-1 rounded ${i <= step ? "bg-usam-primary" : "bg-muted"}`}
                />
              ))}
            </div>

            <div className="mt-6 space-y-4">
              {step === 1 && (
                <>
                  <Field label="Edition title (English)">
                    <input
                      value={draft.title}
                      onChange={(e) => set("title", e.target.value)}
                      className="input"
                      placeholder="Implement Fair — Spring 2027"
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Start date">
                      <input type="date" className="input" value={draft.startDate} onChange={(e) => set("startDate", e.target.value)} />
                    </Field>
                    <Field label="End date">
                      <input type="date" className="input" value={draft.endDate} onChange={(e) => set("endDate", e.target.value)} />
                    </Field>
                  </div>
                  <Field label="Location">
                    <input className="input" value={draft.location} onChange={(e) => set("location", e.target.value)} />
                  </Field>
                  <Field label="Type">
                    <select className="input" value={draft.type} onChange={(e) => set("type", e.target.value as typeof draft.type)}>
                      <option value="virtual">Virtual</option>
                      <option value="hybrid">Hybrid</option>
                      <option value="in-person">In-person</option>
                    </select>
                  </Field>
                </>
              )}
              {step === 2 && (
                <>
                  <Field label="Cover banner">
                    <div className="rounded-md border-2 border-dashed border-border p-8 text-center text-xs text-muted-foreground">
                      Drop image or click to upload (mock)
                    </div>
                  </Field>
                  <Field label="Theme color">
                    <div className="flex gap-2">
                      {["#0a2d2b", "#c5a059", "#0c5b58", "#7d2bff"].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => set("accent", c)}
                          className={`h-9 w-9 rounded-md ring-2 ${draft.accent === c ? "ring-usam-primary" : "ring-transparent"}`}
                          style={{ background: c }}
                        />
                      ))}
                    </div>
                  </Field>
                </>
              )}
              {step === 3 && (
                <>
                  <Field label="Max capacity">
                    <input type="number" className="input" value={draft.capacity} onChange={(e) => set("capacity", Number(e.target.value))} />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Registration opens"><input type="date" className="input" value={draft.regOpen} onChange={(e) => set("regOpen", e.target.value)} /></Field>
                    <Field label="Registration closes"><input type="date" className="input" value={draft.regClose} onChange={(e) => set("regClose", e.target.value)} /></Field>
                  </div>
                  <Field label="Clone from previous edition (optional)">
                    <select className="input" value={draft.cloneFrom} onChange={(e) => set("cloneFrom", e.target.value)}>
                      <option value="">— Start from scratch —</option>
                      {events.map((e) => (
                        <option key={e.id} value={e.id}>{e.title}</option>
                      ))}
                    </select>
                  </Field>
                </>
              )}
              {step === 4 && (
                <div className="rounded-md bg-muted p-4 text-sm">
                  <div className="font-semibold">{draft.title || "Untitled"}</div>
                  <div className="text-xs text-muted-foreground">
                    {draft.location || "—"} · {draft.type} · capacity {draft.capacity}
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">
                    {draft.cloneFrom ? "Cloning settings from selected edition (without registrations/companies)." : "Creating fresh edition."}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-between">
              <button
                disabled={step === 1}
                onClick={() => setStep((s) => s - 1)}
                className="rounded-md px-3 py-2 text-xs font-semibold text-muted-foreground hover:bg-muted disabled:opacity-40"
              >
                Back
              </button>
              {step < 4 ? (
                <button
                  onClick={() => setStep((s) => s + 1)}
                  className="rounded-md bg-usam-primary px-4 py-2 text-xs font-semibold text-white"
                >
                  Continue
                </button>
              ) : (
                <button
                  onClick={onCreate}
                  className="rounded-md bg-usam-gold px-4 py-2 text-xs font-semibold text-[#061f1e]"
                >
                  Create Fair
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`.input{width:100%;border:1px solid hsl(var(--border));border-radius:6px;padding:8px 10px;font-size:13px;background:white;}`}</style>
    </PageWrapper>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
