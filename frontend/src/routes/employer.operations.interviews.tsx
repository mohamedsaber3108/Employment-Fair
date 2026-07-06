import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, Clock, X } from "lucide-react";
import { useEmployerStore, ALL_JOBS } from "@/stores/useEmployerStore";
import { MOCK_CANDIDATES } from "@/data/candidates";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { UsamModal } from "@/components/usam/UsamModal";
import { useUIStore } from "@/stores/useUIStore";
import { fmtDateTime } from "@/utils/formatters";

export const Route = createFileRoute("/employer/operations/interviews")({
  head: () => ({ meta: [{ title: "Interview Pipeline — USAM" }] }),
  component: InterviewsPage,
});

const TABS = ["To Review", "Invited", "Scheduled", "Completed", "Offers Sent"] as const;
type Tab = (typeof TABS)[number];

function InterviewsPage() {
  const { interviewPipeline, offers, meetings, reviewQueue, markInterviewOutcome, inviteToInterview, activeCompanyId } = useEmployerStore();
  const [tab, setTab] = useState<Tab>("To Review");
  const [invite, setInvite] = useState<string | null>(null);
  const addToast = useUIStore((s) => s.addToast);

  // "To review" pulls from completed meetings + reviewQueue
  const toReview = meetings.filter((m) => m.status === "completed" || reviewQueue.includes(m.id));
  const invited = interviewPipeline.filter((i) => i.status === "proposed");
  const scheduled = interviewPipeline.filter((i) => i.status === "scheduled");
  const completed = interviewPipeline.filter((i) => i.status === "completed");

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold">Interview pipeline</h1>
        <p className="text-sm text-muted-foreground">Move candidates from meeting to offer.</p>
      </header>

      <div className="flex flex-wrap gap-1 border-b border-border">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`border-b-2 px-4 py-2 text-sm font-medium ${
              tab === t ? "border-usam-primary text-usam-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "To Review" && (
        <ul className="space-y-3">
          {toReview.length === 0 && <p className="text-sm text-muted-foreground">No candidates awaiting review.</p>}
          {toReview.map((m) => {
            const c = MOCK_CANDIDATES.find((x) => x.id === m.candidateId);
            return (
              <li key={m.id} className="flex items-center justify-between rounded-card border border-border bg-card p-4">
                <div className="flex items-center gap-3">
                  <UsamAvatar name={c?.name ?? "?"} />
                  <div>
                    <p className="font-medium">{c?.name}</p>
                    <p className="text-xs text-muted-foreground">Meeting on {fmtDateTime(m.slot)}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <UsamButton size="sm" variant="primary" onClick={() => setInvite(m.candidateId)}>Invite to interview</UsamButton>
                  <UsamButton size="sm" variant="secondary">Add to shortlist</UsamButton>
                  <UsamButton size="sm" variant="ghost">Not proceeding</UsamButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {tab === "Invited" && (
        <PipelineList list={invited} actionLabel={null} />
      )}

      {tab === "Scheduled" && (
        <PipelineList
          list={scheduled}
          actionLabel="Mark outcome"
          onOutcome={(id, o) => {
            markInterviewOutcome(id, o);
            addToast({ title: `Marked as ${o}`, variant: "success" });
          }}
        />
      )}

      {tab === "Completed" && <PipelineList list={completed} actionLabel={null} />}

      {tab === "Offers Sent" && (
        <ul className="grid gap-3 md:grid-cols-2">
          {offers.length === 0 && <p className="text-sm text-muted-foreground">No offers sent yet.</p>}
          {offers.map((o) => {
            const c = MOCK_CANDIDATES.find((x) => x.id === o.candidateId);
            return (
              <li key={o.id} className="rounded-card border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <UsamAvatar name={c?.name ?? "?"} />
                    <div>
                      <p className="font-medium">{c?.name}</p>
                      <p className="text-xs text-muted-foreground">{o.role}</p>
                    </div>
                  </div>
                  <UsamBadge variant={o.status === "accepted" ? "success" : o.status === "declined" ? "error" : "warning"}>
                    {o.status}
                  </UsamBadge>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">Expires {fmtDateTime(o.expiryDate)}</p>
              </li>
            );
          })}
        </ul>
      )}

      <InviteModal
        candidateId={invite}
        onClose={() => setInvite(null)}
        onSubmit={(jobId, slots) => {
          if (invite) {
            inviteToInterview(invite, jobId, slots);
            addToast({ title: "Interview invite sent", variant: "success" });
          }
          setInvite(null);
        }}
        companyId={activeCompanyId}
      />
    </div>
  );
}

function PipelineList({
  list,
  actionLabel,
  onOutcome,
}: {
  list: ReturnType<typeof useEmployerStore.getState>["interviewPipeline"];
  actionLabel: string | null;
  onOutcome?: (id: string, o: "offer" | "rejected" | "hold") => void;
}) {
  if (list.length === 0) return <p className="text-sm text-muted-foreground">No items here yet.</p>;
  return (
    <ul className="space-y-3">
      {list.map((i) => {
        const c = MOCK_CANDIDATES.find((x) => x.id === i.candidateId);
        return (
          <li key={i.id} className="rounded-card border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <UsamAvatar name={c?.name ?? "?"} />
                <div>
                  <p className="font-medium">{c?.name}</p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock size={12} /> {i.confirmedSlot ? fmtDateTime(i.confirmedSlot) : `${i.proposedSlots.length} slots proposed`}
                  </p>
                </div>
              </div>
              {actionLabel && onOutcome && (
                <div className="flex gap-2">
                  <UsamButton size="sm" variant="primary" leftIcon={CheckCircle2} onClick={() => onOutcome(i.id, "offer")}>
                    Proceed to offer
                  </UsamButton>
                  <UsamButton size="sm" variant="ghost" onClick={() => onOutcome(i.id, "hold")}>Hold</UsamButton>
                  <UsamButton size="sm" variant="ghost" leftIcon={X} onClick={() => onOutcome(i.id, "rejected")}>Not proceeding</UsamButton>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function InviteModal({
  candidateId,
  onClose,
  onSubmit,
  companyId,
}: {
  candidateId: string | null;
  onClose: () => void;
  onSubmit: (jobId: string, slots: string[]) => void;
  companyId: string;
}) {
  const myJobs = ALL_JOBS.filter((j) => j.companyId === companyId);
  const [step, setStep] = useState(1);
  const [jobId, setJobId] = useState(myJobs[0]?.id ?? "");
  const [type, setType] = useState<"online" | "phone" | "onsite">("online");
  const [slots, setSlots] = useState<string[]>([]);
  const [msg, setMsg] = useState("");

  if (!candidateId) return null;
  const c = MOCK_CANDIDATES.find((x) => x.id === candidateId);

  // mock slots: next 3 days, 3 times each
  const slotOptions = Array.from({ length: 9 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + Math.floor(i / 3) + 1);
    d.setHours(10 + (i % 3) * 2, 0, 0, 0);
    return d.toISOString();
  });

  return (
    <UsamModal open={!!candidateId} onClose={onClose} title={`Invite ${c?.name ?? "candidate"} to interview`} size="lg">
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className={`h-1.5 flex-1 rounded-full ${step >= n ? "bg-usam-primary" : "bg-muted"}`} />
          ))}
        </div>
        {step === 1 && (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Position</label>
              <select value={jobId} onChange={(e) => setJobId(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-background p-2 text-sm">
                {myJobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Interview type</label>
              <div className="mt-2 flex gap-2">
                {(["online", "phone", "onsite"] as const).map((t) => (
                  <button key={t} onClick={() => setType(t)} className={`rounded-full px-3 py-1 text-xs capitalize ${type === t ? "bg-usam-primary text-white" : "border border-border"}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end">
              <UsamButton onClick={() => setStep(2)}>Next</UsamButton>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Pick up to 3 slots to offer the candidate.</p>
            <div className="grid grid-cols-3 gap-2">
              {slotOptions.map((s) => {
                const on = slots.includes(s);
                return (
                  <button
                    key={s}
                    onClick={() =>
                      setSlots((arr) => on ? arr.filter((x) => x !== s) : arr.length >= 3 ? arr : [...arr, s])
                    }
                    className={`rounded-lg border p-3 text-left text-xs ${on ? "border-usam-primary bg-usam-accent-soft" : "border-border"}`}
                  >
                    {new Date(s).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" })}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-between">
              <UsamButton variant="ghost" onClick={() => setStep(1)}>Back</UsamButton>
              <UsamButton onClick={() => setStep(3)} disabled={slots.length === 0}>Next</UsamButton>
            </div>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-3">
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Optional message</label>
            <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={4} className="w-full rounded-lg border border-border bg-background p-3 text-sm" />
            <div className="flex justify-between">
              <UsamButton variant="ghost" onClick={() => setStep(2)}>Back</UsamButton>
              <UsamButton onClick={() => onSubmit(jobId, slots)}>Send invite</UsamButton>
            </div>
          </div>
        )}
      </div>
    </UsamModal>
  );
}
