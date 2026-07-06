import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { LayoutGrid, Table as TableIcon, Download, Send } from "lucide-react";
import { motion } from "framer-motion";
import { useEmployerStore } from "@/stores/useEmployerStore";
import { MOCK_CANDIDATES } from "@/data/candidates";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { UsamButton } from "@/components/usam/UsamButton";
import { useUIStore } from "@/stores/useUIStore";
import type { ShortlistStage } from "@/types";

export const Route = createFileRoute("/employer/talent/shortlist")({
  head: () => ({ meta: [{ title: "Shortlist — USAM" }] }),
  component: Shortlist,
});

const COLUMNS: Array<{ id: ShortlistStage; label: string }> = [
  { id: "saved", label: "Saved" },
  { id: "contacted", label: "Contacted" },
  { id: "screened", label: "Screened" },
  { id: "interview", label: "Interview" },
  { id: "offer", label: "Offer extended" },
];

function Shortlist() {
  const { shortlist, moveShortlistStage } = useEmployerStore();
  const [view, setView] = useState<"board" | "table">("board");
  const [dragging, setDragging] = useState<string | null>(null);
  const addToast = useUIStore((s) => s.addToast);

  return (
    <div className="mx-auto max-w-[1500px] px-6 py-8 space-y-4">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold">Shortlist</h1>
          <p className="text-sm text-muted-foreground">Drag candidates between stages.</p>
        </div>
        <div className="flex items-center gap-2">
          <UsamButton variant="ghost" size="sm" leftIcon={Download}>Export selected</UsamButton>
          <UsamButton variant="ghost" size="sm" leftIcon={Send}>Send message</UsamButton>
          <div className="flex items-center gap-1 rounded-md border border-border p-0.5">
            <button onClick={() => setView("board")} className={`rounded p-1.5 ${view === "board" ? "bg-muted" : ""}`}>
              <LayoutGrid size={14} />
            </button>
            <button onClick={() => setView("table")} className={`rounded p-1.5 ${view === "table" ? "bg-muted" : ""}`}>
              <TableIcon size={14} />
            </button>
          </div>
        </div>
      </header>

      {view === "board" ? (
        <div className="grid gap-3 lg:grid-cols-5">
          {COLUMNS.map((col) => {
            const items = shortlist.filter((s) => s.stage === col.id);
            return (
              <div
                key={col.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragging) {
                    moveShortlistStage(dragging, col.id);
                    setDragging(null);
                    if (col.id === "interview") addToast({ title: "Interview flow initiated", variant: "info" });
                    if (col.id === "offer") addToast({ title: "Offer creation triggered", variant: "info" });
                  }
                }}
                className="rounded-card border border-border bg-muted/30 p-3"
              >
                <header className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold">{col.label}</h2>
                  <UsamBadge variant="neutral">{items.length}</UsamBadge>
                </header>
                <div className="space-y-2">
                  {items.map((entry) => {
                    const c = MOCK_CANDIDATES.find((x) => x.id === entry.candidateId);
                    if (!c) return null;
                    return (
                      <motion.div
                        key={entry.id}
                        draggable
                        onDragStart={() => setDragging(entry.id)}
                        whileHover={{ y: -2 }}
                        className="cursor-grab rounded-lg border border-border bg-card p-3 active:cursor-grabbing"
                      >
                        <div className="flex items-center gap-2">
                          <UsamAvatar name={c.name} size="sm" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{c.name}</p>
                            <p className="truncate text-xs text-muted-foreground">{c.major}</p>
                          </div>
                        </div>
                        {entry.tags.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {entry.tags.map((t) => <UsamBadge key={t} variant="accent">{t}</UsamBadge>)}
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                  {items.length === 0 && (
                    <p className="text-center text-xs text-muted-foreground py-6">Drop candidates here</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Candidate</th>
                <th className="px-4 py-3 text-left">Stage</th>
                <th className="px-4 py-3 text-left">Tags</th>
                <th className="px-4 py-3 text-left">Moved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {shortlist.map((e) => {
                const c = MOCK_CANDIDATES.find((x) => x.id === e.candidateId);
                return (
                  <tr key={e.id}>
                    <td className="px-4 py-3"><div className="flex items-center gap-2"><UsamAvatar name={c?.name ?? "?"} size="sm" />{c?.name}</div></td>
                    <td className="px-4 py-3 capitalize">{e.stage}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{e.tags.join(", ")}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(e.movedAt).toLocaleDateString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
