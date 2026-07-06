import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, MoreVertical, Trash2 } from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { useAdminStore } from "@/stores/useAdminStore";

export const Route = createFileRoute("/owner/events")({
  head: () => ({ meta: [{ title: "All Events — USAM Owner" }] }),
  component: OwnerEvents,
});

const STATUS_COLORS: Record<string, string> = {
  live: "bg-red-100 text-red-700",
  published: "bg-emerald-100 text-emerald-700",
  ended: "bg-gray-200 text-gray-700",
  draft: "bg-amber-100 text-amber-800",
  archived: "bg-gray-100 text-gray-500",
};

function OwnerEvents() {
  const events = useAdminStore((s) => s.events);
  const [statusFilter, setStatusFilter] = useState("all");
  const [confirmDel, setConfirmDel] = useState<string | null>(null);

  const filtered = events.filter((e) => statusFilter === "all" || e.status === statusFilter);

  return (
    <PageWrapper
      title="All Events"
      description="Every event ever created on the platform."
      actions={
        <Link to="/admin/events" className="rounded-md bg-usam-primary px-3.5 py-2 text-xs font-semibold text-white">
          <Plus className="inline h-3 w-3 -mt-0.5" /> Create New Event
        </Link>
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-md border border-border bg-white px-2 py-2 text-xs">
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="live">Live</option>
          <option value="ended">Ended</option>
          <option value="archived">Archived</option>
        </select>
        <select className="rounded-md border border-border bg-white px-2 py-2 text-xs"><option>Any year</option><option>2026</option><option>2025</option></select>
        <select className="rounded-md border border-border bg-white px-2 py-2 text-xs"><option>Any type</option><option>Hybrid</option><option>Virtual</option><option>In-person</option></select>
      </div>

      <div className="overflow-hidden rounded-card border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Edition</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Dates</th>
              <th className="px-4 py-3 text-right">Registered</th>
              <th className="px-4 py-3 text-right">Companies</th>
              <th className="px-4 py-3 text-left">Organizer</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e, i) => (
              <tr key={e.id} className="border-t border-border hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{e.title}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${STATUS_COLORS[e.status]}`}>
                    {e.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {new Date(e.startDate).toLocaleDateString()} → {new Date(e.endDate).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-right">{e.stats.registered.toLocaleString()}</td>
                <td className="px-4 py-3 text-right">{e.stats.companies}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {["Nora Al-Khaled", "Tariq Yamani", "Hessa Al-Anzi"][i % 3]}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-1">
                    <Link to="/admin/events/$id" params={{ id: e.id }} className="rounded px-2 py-1 text-xs font-semibold text-usam-primary hover:bg-muted">
                      View
                    </Link>
                    <button onClick={() => setConfirmDel(e.id)} className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-red-600">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <button className="rounded p-1 text-muted-foreground hover:bg-muted">
                      <MoreVertical className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {confirmDel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={() => setConfirmDel(null)}>
          <div className="w-full max-w-sm rounded-card bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-lg font-semibold">Delete event?</h3>
            <p className="mt-2 text-sm text-muted-foreground">This permanently removes the event and all its data. This cannot be undone.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setConfirmDel(null)} className="rounded-md px-3 py-2 text-xs font-semibold">Cancel</button>
              <button onClick={() => setConfirmDel(null)} className="rounded-md bg-red-600 px-3 py-2 text-xs font-semibold text-white">Delete forever</button>
            </div>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
