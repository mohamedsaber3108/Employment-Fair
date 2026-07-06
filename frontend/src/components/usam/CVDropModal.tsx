import { useState } from "react";
import { CheckCircle2, FileText, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { UsamModal } from "@/components/usam/UsamModal";
import { UsamButton } from "@/components/usam/UsamButton";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useUIStore } from "@/stores/useUIStore";

interface Props {
  open: boolean;
  onClose: () => void;
  companyId: string;
  companyName: string;
  jobId: string;
  jobTitle: string;
}

export function CVDropModal({ open, onClose, companyId, companyName, jobId, jobTitle }: Props) {
  const profile = useCandidateStore((s) => s.profile);
  const dropCV = useCandidateStore((s) => s.dropCV);
  const addToast = useUIStore((s) => s.addToast);
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const hasCV = !!profile.cvFileName || (profile.skills?.length ?? 0) >= 3; // mock: profile completeness gate

  const submit = () => {
    dropCV(companyId, jobId, note);
    setDone(true);
    addToast({
      title: "+20 USAM points",
      body: `CV sent to ${companyName}'s recruiting team.`,
      variant: "success",
    });
    setTimeout(() => {
      setDone(false);
      setNote("");
      onClose();
    }, 1800);
  };

  return (
    <UsamModal open={open} onClose={onClose} title={`Submit your CV to ${companyName}`} size="md">
      {done ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-3 py-8 text-center"
        >
          <CheckCircle2 className="h-14 w-14 text-usam-success" />
          <p className="font-display text-lg font-semibold">CV sent</p>
          <p className="text-sm text-muted-foreground">
            {companyName}'s team will review it shortly.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm">
            <p className="text-muted-foreground">Applying for</p>
            <p className="font-medium">{jobTitle}</p>
          </div>

          {hasCV ? (
            <div className="flex items-center gap-3 rounded-lg border border-border p-3">
              <FileText size={18} className="text-usam-primary" />
              <div>
                <p className="text-sm font-medium">{profile.name.replace(/\s+/g, "_")}_CV.pdf</p>
                <p className="text-xs text-muted-foreground">Uploaded · ready to send</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
              <AlertCircle size={16} />
              Upload a CV first from your profile to send it to this company.
            </div>
          )}

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Cover note (optional)
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, 300))}
              rows={4}
              placeholder={`Why ${companyName} stands out to you...`}
              className="mt-1 w-full rounded-lg border border-border bg-background p-3 text-sm"
            />
            <p className="mt-1 text-right text-xs text-muted-foreground">{note.length}/300</p>
          </div>

          <div className="flex justify-end gap-2">
            <UsamButton variant="ghost" onClick={onClose}>Cancel</UsamButton>
            <UsamButton variant="primary" onClick={submit} disabled={!hasCV}>
              Submit CV
            </UsamButton>
          </div>
        </div>
      )}
    </UsamModal>
  );
}
