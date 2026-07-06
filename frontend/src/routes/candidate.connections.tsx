import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Eye, MessageSquare } from "lucide-react";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useUIStore } from "@/stores/useUIStore";
import { MOCK_COMPANIES } from "@/data/companies";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { cn } from "@/lib/utils";
import type { Connection } from "@/types";

export const Route = createFileRoute("/candidate/connections")({
  head: () => ({ meta: [{ title: "Connections — USAM" }] }),
  component: ConnectionsPage,
});

type Tab = "all" | "companies" | "pending";
const TABS: { id: Tab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "companies", label: "Companies" },
  { id: "pending", label: "Pending" },
];

function ConnectionsPage() {
  const [tab, setTab] = useState<Tab>("all");
  const connections = useCandidateStore((s) => s.connections);

  const filtered = connections.filter((c) => {
    if (tab === "pending") return c.status === "pending";
    if (tab === "companies") return !!c.companyId;
    return true;
  });

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <header>
        <h1 className="font-display text-3xl font-semibold">Your Fair Network</h1>
        <p className="mt-1 text-sm text-usam-text-muted">
          People and companies you connected with at USAM.
        </p>
      </header>

      <nav className="mt-6 flex gap-1 border-b border-usam-border">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "border-b-2 px-4 py-3 text-sm font-medium",
              tab === t.id
                ? "border-usam-primary text-usam-primary"
                : "border-transparent text-usam-text-muted",
            )}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <ul className="mt-6 space-y-3">
        {filtered.length === 0 && (
          <li className="rounded-2xl border border-dashed border-usam-border p-10 text-center text-sm text-usam-text-muted">
            No connections in this view.
          </li>
        )}
        {filtered.map((c) => (
          <ConnectionRow key={c.id} c={c} />
        ))}
      </ul>
    </div>
  );
}

function ConnectionRow({ c }: { c: Connection }) {
  const company = MOCK_COMPANIES.find((co) => co.id === c.companyId);
  const addToast = useUIStore((s) => s.addToast);
  const respond = useCandidateStore((s) => s.respondToConnection);
  const last = c.interactionHistory[c.interactionHistory.length - 1];

  return (
    <li className="flex items-center gap-4 rounded-2xl border border-usam-border bg-white p-4 shadow-usam-sm">
      <UsamAvatar name={company?.name ?? "Recruiter"} size="md" />
      <div className="flex-1">
        <div className="font-semibold">{company?.name ?? "Recruiter"}</div>
        <div className="text-xs text-usam-text-muted">
          Connected via {c.source.replace(/-/g, " ")}
        </div>
        {last && (
          <div className="mt-1 text-xs text-usam-text-muted">
            Last: {last.type} · {new Date(last.at).toLocaleDateString()}
          </div>
        )}
      </div>
      <UsamBadge variant={c.status === "accepted" ? "success" : c.status === "pending" ? "warning" : "neutral"}>
        {c.status}
      </UsamBadge>

      {c.status === "pending" ? (
        <div className="flex gap-2">
          <UsamButton
            size="sm"
            onClick={() => {
              respond(c.id, "accept");
              addToast({ title: "Connection accepted — messaging unlocked", variant: "success" });
            }}
          >
            Accept
          </UsamButton>
          <UsamButton
            size="sm"
            variant="ghost"
            onClick={() => {
              respond(c.id, "decline");
              addToast({ title: "Connection declined", variant: "info" });
            }}
          >
            Decline
          </UsamButton>
        </div>
      ) : c.status === "accepted" ? (
        <div className="flex gap-2">
          <UsamButton
            size="sm"
            variant="ghost"
            leftIcon={MessageSquare}
            onClick={() => (window.location.href = "/candidate/messages")}
          >
            Message
          </UsamButton>
          <UsamButton size="sm" variant="ghost" leftIcon={Eye}>
            Profile
          </UsamButton>
        </div>
      ) : null}
    </li>
  );
}
