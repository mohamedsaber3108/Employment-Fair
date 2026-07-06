import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useUIStore } from "@/stores/useUIStore";
import { MOCK_COMPANIES } from "@/data/companies";
import { MeetingCard } from "@/components/common/MeetingCard";
import { EmptyState } from "@/components/data-display/EmptyState";
import { CalendarClock } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/candidate/meetings")({
  head: () => ({ meta: [{ title: "My Meetings — USAM" }] }),
  component: MeetingsPage,
});

type Tab = "upcoming" | "completed" | "cancelled";

function MeetingsPage() {
  const [tab, setTab] = useState<Tab>("upcoming");
  const meetings = useCandidateStore((s) => s.meetings);
  const rateMeeting = useCandidateStore((s) => s.rateMeeting);
  const completeMeeting = useCandidateStore((s) => s.completeMeeting);
  const addToast = useUIStore((s) => s.addToast);

  const filtered = meetings.filter((m) => {
    if (tab === "upcoming") return m.status === "confirmed" || m.status === "requested";
    if (tab === "completed") return m.status === "completed";
    return m.status === "cancelled" || m.status === "no-show";
  });

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <header>
        <h1 className="font-display text-3xl font-semibold">My Meetings</h1>
        <p className="mt-1 text-sm text-usam-text-muted">Manage your 1:1 conversations.</p>
      </header>

      <nav className="mt-6 flex gap-1 border-b border-usam-border">
        {(["upcoming", "completed", "cancelled"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "border-b-2 px-4 py-3 text-sm font-medium capitalize",
              tab === t
                ? "border-usam-primary text-usam-primary"
                : "border-transparent text-usam-text-muted",
            )}
          >
            {t}
          </button>
        ))}
      </nav>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {filtered.length === 0 && (
          <div className="md:col-span-2">
            <EmptyState
              icon={CalendarClock}
              title={`No ${tab} meetings`}
              description="Book a 1:1 with a recruiter from any company booth."
            />
          </div>
        )}
        {filtered.map((m) => (
          <MeetingCard
            key={m.id}
            meeting={m}
            company={MOCK_COMPANIES.find((c) => c.id === m.companyId)}
            onCancel={() => addToast({ title: "Meeting cancelled", variant: "info" })}
            onRate={(rating, note) => {
              if (m.status !== "completed") completeMeeting(m.id);
              rateMeeting(m.id, rating, note);
              addToast({ title: "Rating saved", variant: "success" });
            }}
          />
        ))}
      </div>
    </div>
  );
}
