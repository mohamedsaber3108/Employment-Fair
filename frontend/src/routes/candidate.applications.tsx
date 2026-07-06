import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Calendar, Check, Eye, Star, X, Clock, Sparkles } from "lucide-react";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useEmployerStore } from "@/stores/useEmployerStore";
import { useUIStore } from "@/stores/useUIStore";
import { MOCK_COMPANIES, MOCK_JOBS } from "@/data/companies";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamModal } from "@/components/usam/UsamModal";
import { cn } from "@/lib/utils";
import type { Application, ApplicationStatus, Interview, Offer } from "@/types";

export const Route = createFileRoute("/candidate/applications")({
  head: () => ({ meta: [{ title: "My Applications — USAM" }] }),
  component: ApplicationsPage,
});

const STAGES: ApplicationStatus[] = [
  "submitted",
  "viewed",
  "shortlisted",
  "interview",
  "offer",
  "rejected",
];

const STAGE_LABEL: Record<ApplicationStatus, string> = {
  submitted: "Applied",
  viewed: "Viewed",
  shortlisted: "Shortlisted",
  interview: "Interview",
  offer: "Offer",
  rejected: "Closed",
  withdrawn: "Closed",
};

function ApplicationsPage() {
  const apps = useCandidateStore((s) => s.applications);
  const withdraw = useCandidateStore((s) => s.withdrawApplication);
  const candidateId = useCandidateStore((s) => s.profile.id);
  const interviews = useEmployerStore((s) =>
    s.interviewPipeline.filter((i) => i.candidateId === candidateId),
  );
  const offers = useEmployerStore((s) =>
    s.offers.filter((o) => o.candidateId === candidateId),
  );
  const addToast = useUIStore((s) => s.addToast);

  // Derive applications enriched with employer-side interview/offer status
  const enrichedApps = useMemo(() => {
    return apps.map((a) => {
      const iv = interviews.find((i) => i.applicationId === a.id);
      const off = offers.find((o) => o.interviewId === iv?.id);
      let status: ApplicationStatus = a.status;
      if (off) status = "offer";
      else if (iv) status = "interview";
      return { app: a, iv, off, status };
    });
  }, [apps, interviews, offers]);

  const byStage = STAGES.map((stage) => ({
    stage,
    items: enrichedApps.filter(({ status }) =>
      stage === "rejected"
        ? status === "rejected" || enrichedApps.find((e) => e.status === status)?.app.status === "withdrawn"
        : status === stage,
    ),
  }));

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <header>
        <h1 className="font-display text-3xl font-semibold">My Applications</h1>
        <p className="mt-1 text-sm text-usam-text-muted">
          Track every step — from applied to offer.
        </p>
      </header>

      <div className="mt-8 overflow-x-auto">
        <div className="flex min-w-[1200px] gap-4">
          {byStage.map(({ stage, items }) => (
            <div key={stage} className="w-72 flex-shrink-0">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-usam-text-muted">
                  {STAGE_LABEL[stage]}
                </span>
                <UsamBadge variant="outline">{items.length}</UsamBadge>
              </div>
              <ul className="space-y-3">
                {items.map(({ app, iv, off }) => (
                  <ApplicationCard
                    key={app.id}
                    app={app}
                    interview={iv}
                    offer={off}
                    onWithdraw={() => {
                      withdraw(app.id);
                      addToast({ title: "Application withdrawn", variant: "info" });
                    }}
                  />
                ))}
                {items.length === 0 && (
                  <li className="rounded-xl border border-dashed border-usam-border p-4 text-center text-xs text-usam-text-muted">
                    Empty
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ApplicationCard({
  app,
  interview,
  offer,
  onWithdraw,
}: {
  app: Application;
  interview?: Interview;
  offer?: Offer;
  onWithdraw: () => void;
}) {
  const company = MOCK_COMPANIES.find((c) => c.id === app.companyId);
  const job = MOCK_JOBS.find((j) => j.id === app.jobId);
  const date = new Date(app.createdAt).toLocaleDateString();
  const respondInterview = useCandidateStore((s) => s.respondToInterview);
  const addToast = useUIStore((s) => s.addToast);
  const [showOffer, setShowOffer] = useState(false);
  const [showDecline, setShowDecline] = useState(false);
  const [declineMsg, setDeclineMsg] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<string | undefined>(
    interview?.confirmedSlot ?? interview?.proposedSlots[0],
  );

  const effective: ApplicationStatus = offer
    ? "offer"
    : interview
      ? "interview"
      : app.status;

  const borderMap: Partial<Record<ApplicationStatus, string>> = {
    shortlisted: "border-usam-primary/60",
    interview: "border-usam-error/60",
    offer: "border-usam-gold",
  };
  const borderClass = borderMap[effective] ?? "border-usam-border";

  return (
    <li
      className={cn(
        "rounded-xl border-2 bg-white p-3 text-sm shadow-usam-sm",
        borderClass,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-semibold">{company?.name}</div>
          <div className="text-xs text-usam-text-muted">{job?.title}</div>
        </div>
        {offer && <Star size={14} className="text-usam-gold" fill="currentColor" />}
      </div>
      <div className="mt-2 text-xs text-usam-text-muted">Applied {date}</div>

      {effective === "viewed" && (
        <div className="mt-2 flex items-center gap-1 text-xs text-usam-primary">
          <Eye size={12} /> Company has viewed
        </div>
      )}
      {effective === "shortlisted" && (
        <div className="mt-2 flex items-center gap-1 text-xs text-usam-primary">
          <Star size={12} /> Shortlisted by recruiter
        </div>
      )}

      {/* Interview invite (proposed) */}
      {interview && interview.status === "proposed" && (
        <div className="mt-3 rounded-lg bg-usam-error/10 p-2 text-xs">
          <div className="mb-1 font-semibold text-usam-error">
            Interview invitation · {interview.type}
          </div>
          <div className="space-y-1">
            {interview.proposedSlots.map((slot) => (
              <label
                key={slot}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded border px-2 py-1",
                  selectedSlot === slot
                    ? "border-usam-primary bg-white"
                    : "border-usam-border bg-white/60",
                )}
              >
                <input
                  type="radio"
                  name={`slot_${interview.id}`}
                  checked={selectedSlot === slot}
                  onChange={() => setSelectedSlot(slot)}
                />
                <span>{new Date(slot).toLocaleString()}</span>
              </label>
            ))}
          </div>
          <div className="mt-2 flex gap-1">
            <UsamButton
              size="sm"
              onClick={() => {
                if (!selectedSlot) return;
                respondInterview(interview.id, "accept", selectedSlot);
                addToast({ title: "Interview confirmed", variant: "success" });
              }}
            >
              Accept slot
            </UsamButton>
            <UsamButton
              size="sm"
              variant="ghost"
              onClick={() => setShowDecline(true)}
            >
              Decline
            </UsamButton>
          </div>
        </div>
      )}

      {/* Interview scheduled — countdown + prep */}
      {interview && interview.status === "scheduled" && interview.confirmedSlot && (
        <div className="mt-3 rounded-lg border border-usam-primary/30 bg-usam-primary/5 p-2 text-xs">
          <div className="flex items-center gap-1 font-semibold text-usam-primary">
            <Calendar size={12} /> {new Date(interview.confirmedSlot).toLocaleString()}
          </div>
          <CountdownTimer to={interview.confirmedSlot} />
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              addToast({ title: "Calendar invite downloaded (mock)", variant: "info" });
            }}
            className="mt-1 inline-block text-usam-primary underline"
          >
            Add to calendar
          </a>
          {job && (
            <details className="mt-2">
              <summary className="cursor-pointer font-semibold text-usam-text-muted">
                <Sparkles size={10} className="mr-1 inline" />
                AI prep questions
              </summary>
              <ol className="mt-1 list-decimal space-y-1 pl-4 text-usam-text-muted">
                {generatePrepQuestions(job).map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ol>
            </details>
          )}
        </div>
      )}

      {/* Offer */}
      {offer && (
        <div className="mt-3 rounded-lg border border-usam-gold/60 bg-usam-gold/10 p-2 text-xs">
          <div className="font-semibold">Offer extended</div>
          <div className="text-usam-text-muted">
            Expires {new Date(offer.expiryDate).toLocaleDateString()}
          </div>
          <UsamButton
            size="sm"
            variant="gold"
            className="mt-2"
            onClick={() => setShowOffer(true)}
          >
            View full offer
          </UsamButton>
        </div>
      )}

      {effective === "submitted" && !interview && !offer && (
        <UsamButton
          variant="ghost"
          size="sm"
          leftIcon={X}
          className="mt-2"
          onClick={onWithdraw}
        >
          Withdraw
        </UsamButton>
      )}

      {/* Decline modal */}
      <UsamModal
        open={showDecline}
        onClose={() => setShowDecline(false)}
        title="Decline interview"
      >
        <p className="text-sm text-usam-text-muted">
          Let the recruiter know why (optional).
        </p>
        <textarea
          value={declineMsg}
          onChange={(e) => setDeclineMsg(e.target.value)}
          rows={3}
          className="mt-3 w-full rounded-lg border border-usam-border p-2 text-sm"
          placeholder="Schedule conflict, accepted another offer, etc."
        />
        <div className="mt-3 flex justify-end gap-2">
          <UsamButton variant="ghost" onClick={() => setShowDecline(false)}>
            Cancel
          </UsamButton>
          <UsamButton
            variant="danger"
            onClick={() => {
              if (interview) {
                respondInterview(interview.id, "decline", declineMsg);
                addToast({ title: "Interview declined", variant: "info" });
              }
              setShowDecline(false);
            }}
          >
            Send decline
          </UsamButton>
        </div>
      </UsamModal>

      {offer && (
        <OfferDetailModal
          offer={offer}
          companyName={company?.name ?? ""}
          jobTitle={job?.title ?? ""}
          open={showOffer}
          onClose={() => setShowOffer(false)}
        />
      )}
    </li>
  );
}

function CountdownTimer({ to }: { to: string }) {
  const ms = new Date(to).getTime() - Date.now();
  if (ms <= 0) return <span className="text-xs">Happening now</span>;
  const hours = Math.floor(ms / 3600_000);
  const days = Math.floor(hours / 24);
  return (
    <div className="mt-1 flex items-center gap-1 text-xs text-usam-text-muted">
      <Clock size={10} />
      {days > 0 ? `${days}d ${hours % 24}h` : `${hours}h`} to go
    </div>
  );
}

function generatePrepQuestions(job: { title: string; requiredSkills: string[] }) {
  const skills = job.requiredSkills.slice(0, 3);
  return [
    `Walk us through your strongest project related to ${job.title}.`,
    skills[0] ? `How would you debug a production issue involving ${skills[0]}?` : "Tell us about a tough technical problem you solved.",
    skills[1] ? `Compare ${skills[1]} with an alternative you've used.` : "How do you stay current in your field?",
    "Describe a time you disagreed with a teammate and how it resolved.",
    `Why ${job.title}? Why now?`,
  ];
}

function OfferDetailModal({
  offer,
  companyName,
  jobTitle,
  open,
  onClose,
}: {
  offer: Offer;
  companyName: string;
  jobTitle: string;
  open: boolean;
  onClose: () => void;
}) {
  const respond = useCandidateStore((s) => s.respondToOffer);
  const addToast = useUIStore((s) => s.addToast);
  const [declineMsg, setDeclineMsg] = useState("");
  const [view, setView] = useState<"detail" | "decline">("detail");

  return (
    <UsamModal open={open} onClose={onClose} title="Offer details" size="lg">
      {view === "detail" ? (
        <div className="space-y-3 text-sm">
          <div className="rounded-xl border-2 border-usam-gold/40 bg-usam-gold/5 p-4">
            <div className="flex items-center gap-2">
              <Star size={20} className="text-usam-gold" fill="currentColor" />
              <div>
                <div className="font-display text-lg font-semibold">
                  {jobTitle || offer.role}
                </div>
                <div className="text-usam-text-muted">{companyName}</div>
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-usam-text-muted">Salary</dt>
                <dd className="font-semibold">{offer.salaryRange ?? "Disclosed in offer letter"}</dd>
              </div>
              <div>
                <dt className="text-usam-text-muted">Start date</dt>
                <dd className="font-semibold">
                  {offer.startDate ? new Date(offer.startDate).toLocaleDateString() : "Flexible"}
                </dd>
              </div>
              <div>
                <dt className="text-usam-text-muted">Expires</dt>
                <dd className="font-semibold">{new Date(offer.expiryDate).toLocaleDateString()}</dd>
              </div>
              <div>
                <dt className="text-usam-text-muted">Status</dt>
                <dd className="font-semibold capitalize">{offer.status}</dd>
              </div>
            </dl>
          </div>
          {offer.status === "pending" && (
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <UsamButton variant="ghost" onClick={() => setView("decline")}>
                Decline
              </UsamButton>
              <UsamButton
                variant="ghost"
                onClick={() => addToast({ title: "Extension request sent", variant: "info" })}
              >
                Request extension
              </UsamButton>
              <UsamButton
                variant="gold"
                leftIcon={Check}
                onClick={() => {
                  respond(offer.id, "accept");
                  addToast({ title: "Offer accepted — congratulations!", variant: "success" });
                  onClose();
                }}
              >
                Accept offer
              </UsamButton>
            </div>
          )}
          {offer.status !== "pending" && (
            <p className="text-center text-xs text-usam-text-muted">
              You already responded to this offer.
            </p>
          )}
        </div>
      ) : (
        <div>
          <p className="text-sm text-usam-text-muted">
            We'll let the recruiter know. A short note helps.
          </p>
          <textarea
            value={declineMsg}
            onChange={(e) => setDeclineMsg(e.target.value)}
            rows={4}
            className="mt-3 w-full rounded-lg border border-usam-border p-2 text-sm"
            placeholder="Optional message..."
          />
          <div className="mt-3 flex justify-end gap-2">
            <UsamButton variant="ghost" onClick={() => setView("detail")}>
              Back
            </UsamButton>
            <UsamButton
              variant="danger"
              onClick={() => {
                respond(offer.id, "decline", declineMsg);
                addToast({ title: "Offer declined", variant: "info" });
                onClose();
              }}
            >
              Confirm decline
            </UsamButton>
          </div>
        </div>
      )}
    </UsamModal>
  );
}
