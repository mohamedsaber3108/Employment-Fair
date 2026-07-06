import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { useAdminStore } from "@/stores/useAdminStore";

export const Route = createFileRoute("/owner/companies")({
  head: () => ({ meta: [{ title: "All Companies — USAM Owner" }] }),
  component: OwnerCompanies,
});

function OwnerCompanies() {
  const companies = useAdminStore((s) => s.companies);
  const [tab, setTab] = useState<"active" | "pending" | "rejected" | "withdrawn">("active");
  const [open, setOpen] = useState<string | null>(null);

  return (
    <PageWrapper title="All Companies" description={`${companies.length} companies registered on the platform.`}>
      <div className="mb-4 inline-flex rounded-md bg-muted p-1 text-xs font-semibold">
        {(["active", "pending", "rejected", "withdrawn"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded px-3 py-1.5 capitalize ${tab === t ? "bg-white text-foreground shadow-sm" : "text-muted-foreground"}`}>
            {t}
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
              <th className="px-4 py-3 text-left">HQ</th>
              <th className="px-4 py-3 text-right">Events</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {(tab === "active" ? companies : tab === "pending" ? companies.slice(0, 3) : []).map((c) => (
              <tr key={c.id} className="cursor-pointer border-t border-border hover:bg-muted/30" onClick={() => setOpen(c.id)}>
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{c.industry}</td>
                <td className="px-4 py-3 capitalize">{c.tier}</td>
                <td className="px-4 py-3 text-muted-foreground">{c.hq}</td>
                <td className="px-4 py-3 text-right">3</td>
                <td className="px-4 py-3 text-right text-xs text-usam-primary">View →</td>
              </tr>
            ))}
            {tab === "rejected" || tab === "withdrawn" ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-muted-foreground">No companies in this state.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={() => setOpen(null)}>
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            {(() => {
              const c = companies.find((x) => x.id === open)!;
              return (
                <>
                  <h3 className="font-display text-xl font-semibold">{c.name}</h3>
                  <p className="text-xs text-muted-foreground">{c.industry} · {c.hq}</p>
                  <p className="mt-4 text-sm">{c.description}</p>

                  <h4 className="mt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Events participated</h4>
                  <ul className="mt-2 space-y-1 text-sm">
                    <li>• Implement Fair Spring 2026 · Platinum</li>
                    <li>• Implement Fair Spring 2025 · Premium</li>
                    <li>• USAM Jeddah 2024 · Featured</li>
                  </ul>

                  <h4 className="mt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sponsor tier override</h4>
                  <select className="mt-2 w-full rounded-md border border-border px-3 py-2 text-sm">
                    <option>Basic</option><option>Featured</option><option>Premium</option><option>Platinum</option>
                  </select>

                  <div className="mt-6 flex flex-col gap-2">
                    <button className="rounded-md bg-usam-primary px-3 py-2 text-xs font-semibold text-white">Save changes</button>
                    <button className="rounded-md border border-border px-3 py-2 text-xs font-semibold">View all analytics</button>
                    <button className="rounded-md px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50">Suspend</button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
