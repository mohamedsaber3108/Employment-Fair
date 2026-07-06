import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { UsamModal } from "@/components/usam/UsamModal";
import { UsamButton } from "@/components/usam/UsamButton";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useUIStore } from "@/stores/useUIStore";
import type { Job } from "@/types";

interface Props {
  job: Job;
  companyName: string;
  source?: "job-board" | "booth-drop" | "fair-meeting" | "recruiter-invite";
  onClose: () => void;
}

export function ApplyModal({ job, companyName, source = "job-board", onClose }: Props) {
  const submit = useCandidateStore((s) => s.submitApplication);
  const cv = useCandidateStore((s) => s.profile.cvFileName);
  const addToast = useUIStore((s) => s.addToast);
  const [note, setNote] = useState("");
  const [step, setStep] = useState<1 | 2>(1);

  const handleSubmit = () => {
    submit(job.id, job.companyId, source, note);
    addToast({ title: "Application sent", body: `Sent to ${companyName}`, variant: "success" });
    setStep(2);
  };

  return (
    <UsamModal open onClose={onClose} title={step === 1 ? "Apply to this role" : "Application sent"}>
      {step === 1 ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-usam-border bg-usam-light p-3 text-sm">
            <div className="font-semibold">{job.title}</div>
            <div className="text-xs text-usam-text-muted">{companyName} · {job.location}</div>
          </div>

          <div className="rounded-xl border border-usam-border p-3 text-sm">
            <div className="text-xs uppercase tracking-wider text-usam-text-muted">Your CV</div>
            <div className="mt-1">
              {cv ? (
                <span className="font-medium">{cv}</span>
              ) : (
                <span className="text-usam-gold">No CV uploaded — add one to stand out.</span>
              )}
            </div>
          </div>

          <label className="block text-sm">
            <span className="font-medium">Cover note (optional)</span>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, 300))}
              rows={4}
              placeholder="Why are you a great fit for this role?"
              className="mt-1 w-full rounded-xl border border-usam-border p-3 text-sm outline-none focus:border-usam-primary"
            />
            <div className="mt-1 text-right text-xs text-usam-text-muted">{note.length}/300</div>
          </label>

          <div className="flex justify-end gap-2">
            <UsamButton variant="ghost" onClick={onClose}>Cancel</UsamButton>
            <UsamButton onClick={handleSubmit}>Submit Application</UsamButton>
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-4 text-center"
        >
          <CheckCircle2 size={48} className="mx-auto text-usam-success" />
          <div>
            <div className="font-display text-lg font-semibold">Application sent to {companyName}</div>
            <p className="mt-1 text-sm text-usam-text-muted">
              Book a meeting with them while you're at the fair?
            </p>
          </div>
          <div className="flex justify-center gap-2">
            <UsamButton variant="ghost" onClick={onClose}>Close</UsamButton>
            <UsamButton onClick={onClose}>View My Applications</UsamButton>
          </div>
        </motion.div>
      )}
    </UsamModal>
  );
}
