import { useMemo, useState } from "react";
import { CheckCircle2, Calendar as CalendarIcon, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { UsamModal } from "@/components/usam/UsamModal";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useUIStore } from "@/stores/useUIStore";
import { useEventStore } from "@/stores/useEventStore";
import { MOCK_RECRUITERS } from "@/data/companies";

interface Props {
  open: boolean;
  onClose: () => void;
  companyId: string;
  companyName: string;
}

const TIMES = (() => {
  const out: string[] = [];
  for (let h = 9; h < 17; h++) {
    out.push(`${String(h).padStart(2, "0")}:00`);
    out.push(`${String(h).padStart(2, "0")}:30`);
  }
  return out;
})();

export function MeetingBookingPanel({ open, onClose, companyId, companyName }: Props) {
  const recruiters = useMemo(
    () => MOCK_RECRUITERS.filter((r) => r.companyId === companyId),
    [companyId],
  );
  const event = useEventStore((s) => s.currentEvent());
  const bookMeeting = useCandidateStore((s) => s.bookMeeting);
  const addToast = useUIStore((s) => s.addToast);

  const fairDays = useMemo(() => {
    const start = new Date(event.startDate);
    return Array.from({ length: 3 }).map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [event.startDate]);

  const [step, setStep] = useState(1);
  const [recruiterId, setRecruiterId] = useState<string>("");
  const [dayISO, setDayISO] = useState<string>(fairDays[0]?.toISOString() ?? "");
  const [time, setTime] = useState<string>("");
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);

  const reset = () => {
    setStep(1);
    setRecruiterId("");
    setTime("");
    setNote("");
    setDone(false);
  };

  const confirm = () => {
    const day = new Date(dayISO);
    const [h, m] = time.split(":").map(Number);
    day.setHours(h, m, 0, 0);
    bookMeeting({
      candidateId: "self",
      companyId,
      recruiterId: recruiterId || recruiters[0]?.id || "",
      eventId: event.id,
      slot: day.toISOString(),
      durationMinutes: 30,
    });
    setDone(true);
    addToast({
      title: "+40 USAM points",
      body: `Meeting with ${companyName} added to your schedule.`,
      variant: "success",
    });
    setTimeout(() => {
      reset();
      onClose();
    }, 1800);
  };

  // Mock booked slots so the UI has texture
  const bookedSet = useMemo(() => new Set(["10:30", "13:00", "15:00"]), []);
  const almostFullSet = useMemo(() => new Set(["11:00", "14:30"]), []);

  return (
    <UsamModal
      open={open}
      onClose={() => { reset(); onClose(); }}
      title={`Book a meeting with ${companyName}`}
      size="lg"
    >
      {done ? (
        <SuccessState companyName={companyName} dayISO={dayISO} time={time} />
      ) : (
        <div className="space-y-5">
          {/* Step indicator */}
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className={`h-1.5 flex-1 rounded-full ${step >= n ? "bg-usam-primary" : "bg-muted"}`} />
            ))}
          </div>

          {step === 1 && (
            <div className="space-y-3">
              <p className="text-sm font-medium">Who would you like to meet?</p>
              {recruiters.map((r) => (
                <button
                  key={r.id}
                  onClick={() => { setRecruiterId(r.id); setStep(2); }}
                  className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition ${
                    recruiterId === r.id ? "border-usam-primary bg-usam-accent-soft" : "border-border hover:border-usam-primary/50"
                  }`}
                >
                  <UsamAvatar name={r.name} src={r.avatarUrl} showOnline onlineStatus={r.isOnline ? "online" : "offline"} />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{r.name}</p>
                    <p className="text-xs text-muted-foreground">{r.title}</p>
                  </div>
                  <UsamBadge variant={r.isOnline ? "success" : "neutral"}>
                    {r.isOnline ? "Available" : "Offline"}
                  </UsamBadge>
                </button>
              ))}
              <button
                onClick={() => { setRecruiterId(""); setStep(2); }}
                className="flex w-full items-center justify-between rounded-lg border border-dashed border-border p-3 text-left text-sm hover:border-usam-primary/50"
              >
                <span>Group info session — meet any available recruiter</span>
                <ChevronRight size={16} />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <p className="text-sm font-medium">Pick a fair day</p>
              <div className="flex flex-wrap gap-2">
                {fairDays.map((d) => {
                  const iso = d.toISOString();
                  return (
                    <button
                      key={iso}
                      onClick={() => { setDayISO(iso); setStep(3); }}
                      className={`rounded-lg border px-4 py-3 text-left text-sm ${
                        dayISO === iso ? "border-usam-primary bg-usam-accent-soft" : "border-border"
                      }`}
                    >
                      <p className="font-medium">
                        {d.toLocaleDateString(undefined, { weekday: "long" })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <p className="text-sm font-medium">Choose a time</p>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {TIMES.map((t) => {
                  const booked = bookedSet.has(t);
                  const almost = almostFullSet.has(t);
                  return (
                    <button
                      key={t}
                      disabled={booked}
                      onClick={() => { setTime(t); setStep(4); }}
                      className={`rounded-md border px-2 py-2 text-xs ${
                        booked
                          ? "cursor-not-allowed border-border bg-muted/40 text-muted-foreground line-through"
                          : almost
                            ? "border-amber-300 bg-amber-50 text-amber-900"
                            : time === t
                              ? "border-usam-primary bg-usam-primary text-white"
                              : "border-border bg-background hover:border-usam-primary"
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-muted-foreground">
                <span className="mr-3">⬜ Available</span>
                <span className="mr-3 text-amber-700">⬜ Almost full</span>
                <span className="text-muted-foreground line-through">Booked</span>
              </p>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <p className="text-sm font-medium">Confirm</p>
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="font-display text-lg font-semibold">{companyName}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {recruiters.find((r) => r.id === recruiterId)?.name ?? "Any available recruiter"}
                </p>
                <p className="mt-2 inline-flex items-center gap-2 text-sm">
                  <CalendarIcon size={14} className="text-usam-primary" />
                  {new Date(dayISO).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })} at {time}
                </p>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Prep note for the recruiter (optional)
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value.slice(0, 150))}
                  rows={3}
                  className="mt-1 w-full rounded-lg border border-border bg-background p-3 text-sm"
                />
                <p className="mt-1 text-right text-xs text-muted-foreground">{note.length}/150</p>
              </div>
              <div className="flex justify-end gap-2">
                <UsamButton variant="ghost" onClick={() => setStep(3)}>Back</UsamButton>
                <UsamButton variant="primary" onClick={confirm}>Confirm booking</UsamButton>
              </div>
            </div>
          )}
        </div>
      )}
    </UsamModal>
  );
}

function SuccessState({ companyName, dayISO, time }: { companyName: string; dayISO: string; time: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative flex flex-col items-center gap-3 overflow-hidden py-8 text-center"
    >
      {Array.from({ length: 14 }).map((_, i) => (
        <motion.span
          key={i}
          className="absolute h-2 w-2 rounded-sm"
          style={{
            background: ["#c5a059", "#0a2d2b", "#1f6b66"][i % 3],
            top: "20%",
            left: `${5 + (i * 6.5) % 90}%`,
          }}
          initial={{ y: 0, opacity: 1, rotate: 0 }}
          animate={{ y: 200, opacity: 0, rotate: 360 }}
          transition={{ duration: 1.4, delay: (i % 5) * 0.05 }}
        />
      ))}
      <CheckCircle2 className="h-14 w-14 text-usam-success" />
      <p className="font-display text-lg font-semibold">Meeting confirmed</p>
      <p className="text-sm text-muted-foreground">
        {companyName} · {new Date(dayISO).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} at {time}
      </p>
      <a
        href="#"
        className="text-xs text-usam-primary hover:underline"
        onClick={(e) => e.preventDefault()}
      >
        Add to calendar (.ics)
      </a>
    </motion.div>
  );
}
