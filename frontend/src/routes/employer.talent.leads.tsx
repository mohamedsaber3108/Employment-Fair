import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowUp,
  ArrowDown,
  Minus,
  Eye,
  FileText,
  Calendar,
  Zap,
  Download,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useEmployerStore } from "@/stores/useEmployerStore";
import { MOCK_CANDIDATES } from "@/data/candidates";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { fmtRelative } from "@/utils/formatters";
import type { ApplicationSource, Lead } from "@/types";

export const Route = createFileRoute("/employer/talent/leads")({
  head: () => ({ meta: [{ title: "Candidate Interactions — USAM" }] }),
  component: LeadsPage,
});

const TYPE_ICON: Record<ApplicationSource, typeof Eye> = {
  "job-board": FileText,
  "booth-drop": FileText,
  "fair-meeting": Calendar,
  "recruiter-invite": Zap,
};

const TYPE_LABEL: Record<ApplicationSource, string> = {
  "job-board": "Application",
  "booth-drop": "CV Received",
  "fair-meeting": "Meeting",
  "recruiter-invite": "Interest Signal",
};

function scoreOf(l: Lead): "hot" | "warm" | "cold" {
  if (l.internalRating >= 4 || l.status === "qualified") return "hot";
  if (l.internalRating >= 3) return "warm";
  return "cold";
}

function LeadsPage() {
  const leads = useEmployerStore((s) => s.leads);
  const [filterScore, setFilterScore] = useState<"all" | "hot" | "warm" | "cold">("all");
  const [filterType, setFilterType] = useState<"all" | ApplicationSource>("all");
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      leads.filter(
        (l) =>
          (filterScore === "all" || scoreOf(l) === filterScore) &&
          (filterType === "all" || l.source === filterType),
      ),
    [leads, filterScore, filterType],
  );

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold">Candidate interactions</h1>
          <p className="text-sm text-muted-foreground">All booth visits, CV drops, meetings, and interest signals.</p>
        </div>
        <UsamButton variant="secondary" leftIcon={Download}>Export CSV</UsamButton>
      </header>

      <div className="flex flex-wrap gap-2">
        {(["all", "hot", "warm", "cold"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilterScore(s)}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              filterScore === s ? "bg-usam-primary text-white" : "border border-border"
            }`}
          >
            {s}
          </button>
        ))}
        <span className="mx-2 text-xs text-muted-foreground">|</span>
        {(["all", "booth-drop", "fair-meeting", "recruiter-invite"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilterType(s)}
            className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
              filterType === s ? "bg-usam-primary text-white" : "border border-border"
            }`}
          >
            {s === "all" ? "All types" : TYPE_LABEL[s]}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-card border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-3 py-3 text-left">Candidate</th>
              <th className="px-3 py-3 text-left">University</th>
              <th className="px-3 py-3 text-left">Interaction</th>
              <th className="px-3 py-3 text-left">Lead score</th>
              <th className="px-3 py-3 text-left">Date</th>
              <th className="px-3 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((l) => {
              const c = MOCK_CANDIDATES.find((x) => x.id === l.candidateId);
              const Icon = TYPE_ICON[l.source];
              const sc = scoreOf(l);
              const ScoreIcon = sc === "hot" ? ArrowUp : sc === "warm" ? Minus : ArrowDown;
              const open = expanded === l.id;
              return (
                <>
                  <tr key={l.id}>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <UsamAvatar name={c?.name ?? "?"} size="sm" />
                        {c?.name ?? "Unknown"}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">{c?.university}</td>
                    <td className="px-3 py-3">
                      <span className="inline-flex items-center gap-1.5 text-xs">
                        <Icon size={12} className="text-usam-primary" /> {TYPE_LABEL[l.source]}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <UsamBadge
                        variant={sc === "hot" ? "error" : sc === "warm" ? "warning" : "neutral"}
                      >
                        <ScoreIcon size={12} /> {sc}
                      </UsamBadge>
                    </td>
                    <td className="px-3 py-3 text-xs text-muted-foreground">{fmtRelative(l.createdAt)}</td>
                    <td className="px-3 py-3 text-right">
                      <button onClick={() => setExpanded(open ? null : l.id)} className="text-muted-foreground">
                        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      </button>
                    </td>
                  </tr>
                  {open && (
                    <tr key={`${l.id}-x`} className="bg-muted/20">
                      <td colSpan={6} className="px-6 py-3 text-xs text-muted-foreground">
                        <p>
                          <strong>Recruiter notes:</strong> {l.recruiterNotes || "—"}
                        </p>
                        <p className="mt-1">
                          <strong>Status:</strong> {l.status} · <strong>Internal rating:</strong> {l.internalRating}/5
                        </p>
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-12 text-center text-sm text-muted-foreground">
                  No interactions match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
