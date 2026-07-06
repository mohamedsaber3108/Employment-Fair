import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Flag, AlertTriangle } from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";

export const Route = createFileRoute("/owner/moderation")({
  head: () => ({ meta: [{ title: "Content Moderation — USAM Owner" }] }),
  component: OwnerModeration,
});

const SEED = [
  { id: "m1", content: "Our company is #1 in MENA — better than any competitor like LinkedIn or Bayt.", author: "Acme Inc.", type: "Company description", reporter: "Sara A.", date: "2h ago", status: "pending" },
  { id: "m2", content: "Skip the queue — DM me on WhatsApp +20… for direct interviews", author: "Recruiter @ Globex", type: "Chat message", reporter: "Khalid M.", date: "5h ago", status: "pending" },
  { id: "m3", content: "(long-form 2,400 word description auto-flagged for review)", author: "Initech Labs", type: "Auto-flag · length", reporter: "system", date: "1d ago", status: "pending" },
];

function OwnerModeration() {
  const [rows, setRows] = useState(SEED);
  const act = (id: string) => setRows((rs) => rs.filter((r) => r.id !== id));

  return (
    <PageWrapper title="Content Moderation" description="User reports and automated flags awaiting review.">
      <div className="grid gap-3 md:grid-cols-3">
        <Stat label="Pending review" value={rows.length} icon={Flag} />
        <Stat label="Auto-flagged today" value={4} icon={AlertTriangle} />
        <Stat label="Actions this week" value={17} icon={Flag} />
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Content</th>
              <th className="px-4 py-3 text-left">Author</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-left">Reported by</th>
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border align-top">
                <td className="px-4 py-3 max-w-xs">
                  <p className="line-clamp-2 text-xs text-foreground">{r.content}</p>
                </td>
                <td className="px-4 py-3 text-xs">{r.author}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{r.type}</td>
                <td className="px-4 py-3 text-xs">{r.reporter}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{r.date}</td>
                <td className="px-4 py-3 text-right text-xs">
                  <div className="flex flex-col items-end gap-1">
                    <button onClick={() => act(r.id)} className="text-emerald-700 hover:underline">Approve</button>
                    <button className="text-usam-primary hover:underline">Edit</button>
                    <button onClick={() => act(r.id)} className="text-red-600 hover:underline">Remove</button>
                    <button onClick={() => act(r.id)} className="text-amber-700 hover:underline">Warn user</button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-muted-foreground">Queue empty.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-6 rounded-card border border-border bg-card p-5">
        <h3 className="font-display text-base font-semibold">Automated rules</h3>
        <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
          <li>• Company descriptions over 2,000 words → flagged for review</li>
          <li>• Announcements mentioning external competitor platforms → flagged</li>
          <li>• Chat messages with phone numbers or external messenger handles → flagged</li>
        </ul>
      </div>
    </PageWrapper>
  );
}

function Stat({ label, value, icon: Icon }: { label: string; value: React.ReactNode; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="rounded-card border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
        <Icon className="h-4 w-4 text-usam-primary" />
      </div>
      <div className="mt-2 font-display text-2xl font-semibold">{value}</div>
    </div>
  );
}
