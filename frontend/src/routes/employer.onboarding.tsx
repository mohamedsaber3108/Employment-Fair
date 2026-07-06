import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft, ChevronRight, Bold, List, Upload, Plus, Trash2, CheckCircle2,
} from "lucide-react";
import { useUIStore } from "@/stores/useUIStore";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamInput, UsamTextarea } from "@/components/usam/UsamInput";
import { UsamLogo } from "@/assets/logo/usam-logo";

export const Route = createFileRoute("/employer/onboarding")({
  head: () => ({ meta: [{ title: "Employer Onboarding — USAM" }] }),
  component: EmployerOnboarding,
});

interface Position {
  id: string;
  title: string;
  type: string;
  skills: string;
  body: string;
}

const TYPES = ["Full-time", "Internship", "Contract"];
const FAIR_DAYS = ["Mon Nov 17", "Tue Nov 18", "Wed Nov 19", "Thu Nov 20", "Fri Nov 21"];
const TIME_SLOTS = ["9:00", "9:30", "10:00", "10:30", "11:00", "11:30", "12:00",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];

function EmployerOnboarding() {
  const navigate = useNavigate();
  const addToast = useUIStore((s) => s.addToast);

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);

  const [descEn, setDescEn] = useState("");
  const [showAr, setShowAr] = useState(false);
  const [descAr, setDescAr] = useState("");

  const [logoName, setLogoName] = useState("");
  const [coverName, setCoverName] = useState("");

  const [positions, setPositions] = useState<Position[]>([]);
  const [pTitle, setPTitle] = useState("");
  const [pType, setPType] = useState("Full-time");
  const [pSkills, setPSkills] = useState("");
  const [pDesc, setPDesc] = useState("");

  const [available, setAvailable] = useState<Set<string>>(new Set());

  const total = 4;

  const next = () => {
    setDirection(1);
    if (step === total) {
      addToast({
        title: "Booth setup submitted",
        body: "Your booth setup is in review. We'll notify you when approved.",
        variant: "success",
      });
      navigate({ to: "/employer" });
      return;
    }
    setStep((s) => s + 1);
  };
  const back = () => {
    setDirection(-1);
    setStep((s) => Math.max(1, s - 1));
  };

  const addPosition = () => {
    if (!pTitle) return;
    if (positions.length >= 5) return;
    setPositions((curr) => [
      ...curr,
      { id: crypto.randomUUID(), title: pTitle, type: pType, skills: pSkills, body: pDesc },
    ]);
    setPTitle(""); setPSkills(""); setPDesc(""); setPType("Full-time");
  };
  const removePosition = (id: string) =>
    setPositions((curr) => curr.filter((p) => p.id !== id));

  const toggleSlot = (key: string) => {
    setAvailable((curr) => {
      const next = new Set(curr);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const appendDescEn = (snippet: string) => setDescEn((d) => d + snippet);

  return (
    <main className="min-h-screen bg-usam-bg-soft">
      <header className="border-b border-usam-border bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <UsamLogo className="h-8 w-auto" />
          <span className="text-xs uppercase tracking-wider text-usam-text-secondary">
            Employer booth setup
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="flex items-center justify-between text-xs text-usam-text-secondary">
          <span>Step {step} of {total}</span>
          <span>{Math.round((step / total) * 100)}%</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-usam-border">
          <motion.div initial={false} animate={{ width: `${(step / total) * 100}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }} className="h-full bg-usam-primary" />
        </div>

        <div className="relative mt-8">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              initial={{ opacity: 0, x: direction === 1 ? 60 : -60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction === 1 ? -60 : 60 }}
              transition={{ duration: 0.25 }}
              className="rounded-2xl border border-usam-border bg-white p-8 shadow-usam-sm"
            >
              {step === 1 && (
                <div className="space-y-5">
                  <Header title="Tell candidates about your company" />
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <div className="text-sm font-medium text-usam-text-primary">Company description</div>
                      <div className="flex items-center gap-1">
                        <ToolbarBtn icon={Bold} onClick={() => appendDescEn("**bold text**")} label="Bold" />
                        <ToolbarBtn icon={List} onClick={() => appendDescEn("\n- list item")} label="List" />
                      </div>
                    </div>
                    <UsamTextarea rows={7} value={descEn}
                      onChange={(e) => setDescEn(e.target.value)}
                      placeholder="What makes your company a great place to start a career?" />
                  </div>
                  <label className="flex items-center gap-2 text-sm text-usam-text-secondary">
                    <input type="checkbox" checked={showAr} onChange={(e) => setShowAr(e.target.checked)}
                      className="h-4 w-4 rounded border-usam-border accent-usam-primary" />
                    Add Arabic description
                  </label>
                  {showAr && (
                    <UsamTextarea rows={5} value={descAr} onChange={(e) => setDescAr(e.target.value)}
                      placeholder="الوصف بالعربية…" dir="rtl" />
                  )}
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <Header title="Upload your branding" subtitle="Logo and cover image for your booth." />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <Label>Logo</Label>
                      <DropTarget fileName={logoName} onPick={setLogoName} hint="Square, min 400×400" />
                      <div className="mt-3 flex h-24 w-24 items-center justify-center rounded-xl border border-dashed border-usam-border bg-usam-bg-soft text-xs text-usam-text-secondary">
                        {logoName ? "Preview" : "Logo preview"}
                      </div>
                    </div>
                    <div>
                      <Label>Cover image</Label>
                      <DropTarget fileName={coverName} onPick={setCoverName} hint="3:1 ratio, min 1200×400" />
                      <div className="mt-3 flex aspect-[3/1] w-full items-center justify-center rounded-xl border border-dashed border-usam-border bg-usam-bg-soft text-xs text-usam-text-secondary">
                        {coverName ? "Crop guide visible on save" : "Cover preview"}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <Header title="Add positions for this fair"
                    subtitle="These are positions you're hiring for at this fair specifically. Up to 5 for MVP." />
                  <div className="space-y-3 rounded-xl border border-usam-border bg-usam-bg-soft p-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <UsamInput label="Title" value={pTitle} onChange={(e) => setPTitle(e.target.value)}
                        placeholder="Frontend Engineer Intern" />
                      <div>
                        <Label>Type</Label>
                        <select value={pType} onChange={(e) => setPType(e.target.value)}
                          className="h-10 w-full rounded-lg border border-usam-border bg-white px-3 text-sm">
                          {TYPES.map((t) => <option key={t}>{t}</option>)}
                        </select>
                      </div>
                    </div>
                    <UsamInput label="Required skills (3–5, comma-separated)"
                      value={pSkills} onChange={(e) => setPSkills(e.target.value)}
                      placeholder="React, TypeScript, Tailwind" />
                    <UsamTextarea label="Brief description" rows={3} value={pDesc}
                      onChange={(e) => setPDesc(e.target.value)} />
                    <UsamButton leftIcon={Plus} variant="secondary" onClick={addPosition}
                      disabled={!pTitle || positions.length >= 5}>
                      Add position
                    </UsamButton>
                  </div>
                  {positions.length > 0 && (
                    <ul className="space-y-2">
                      {positions.map((p) => (
                        <li key={p.id}
                          className="flex items-start justify-between gap-3 rounded-lg border border-usam-border bg-white p-4">
                          <div>
                            <div className="font-medium text-usam-text-primary">{p.title}</div>
                            <div className="text-xs text-usam-text-secondary">{p.type} · {p.skills}</div>
                          </div>
                          <button onClick={() => removePosition(p.id)}
                            className="text-usam-text-secondary hover:text-usam-error" aria-label="Remove">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="text-xs text-usam-text-secondary">
                    {positions.length}/5 positions added
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-5">
                  <Header title="Set meeting availability"
                    subtitle="Click slots when your recruiters can take 1:1 meetings during fair days." />
                  <div className="overflow-auto rounded-xl border border-usam-border">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-usam-bg-soft">
                          <th className="sticky left-0 z-10 bg-usam-bg-soft p-2 text-left font-medium text-usam-text-secondary">
                            Time
                          </th>
                          {FAIR_DAYS.map((d) => (
                            <th key={d} className="p-2 text-center font-medium text-usam-text-secondary">{d}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {TIME_SLOTS.map((time) => (
                          <tr key={time} className="border-t border-usam-border">
                            <td className="sticky left-0 z-10 bg-white p-2 font-medium text-usam-text-secondary">{time}</td>
                            {FAIR_DAYS.map((d) => {
                              const key = `${d}-${time}`;
                              const on = available.has(key);
                              return (
                                <td key={key} className="p-1">
                                  <button onClick={() => toggleSlot(key)}
                                    className={`h-8 w-full rounded-md border text-xs transition ${
                                      on
                                        ? "border-usam-primary bg-usam-primary text-white"
                                        : "border-usam-border bg-white hover:border-usam-primary/50"
                                    }`}>
                                    {on ? "✓" : ""}
                                  </button>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="rounded-lg bg-usam-primary/[0.05] px-4 py-3 text-sm text-usam-primary">
                    <strong className="font-semibold">{available.size}</strong> slots marked available
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <button type="button" onClick={back} disabled={step === 1}
            className="inline-flex items-center gap-1 text-sm font-medium text-usam-text-secondary disabled:opacity-40">
            <ChevronLeft className="h-4 w-4" /> Back
          </button>
          <UsamButton onClick={next} variant="primary"
            rightIcon={step === total ? CheckCircle2 : ChevronRight}>
            {step === total ? "Submit booth for review" : "Continue"}
          </UsamButton>
        </div>
      </div>
    </main>
  );
}

function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div>
      <h2 className="font-display text-2xl font-semibold text-usam-text-primary"
        style={{ fontFamily: "var(--font-display)" }}>{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-usam-text-secondary">{subtitle}</p>}
    </div>
  );
}
function Label({ children }: { children: React.ReactNode }) {
  return <div className="mb-1.5 text-sm font-medium text-usam-text-primary">{children}</div>;
}
function ToolbarBtn({
  icon: Icon, onClick, label,
}: { icon: typeof Bold; onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label}
      className="rounded-md border border-usam-border bg-white p-1.5 text-usam-text-secondary hover:border-usam-primary hover:text-usam-primary">
      <Icon className="h-3.5 w-3.5" />
    </button>
  );
}
function DropTarget({
  fileName, onPick, hint,
}: { fileName: string; onPick: (name: string) => void; hint?: string }) {
  return (
    <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-usam-border bg-usam-bg-soft py-6 text-center hover:border-usam-primary">
      <Upload className="h-5 w-5 text-usam-primary" />
      <div className="text-xs font-medium text-usam-text-primary">
        {fileName || "Click to upload"}
      </div>
      {hint && <div className="text-[11px] text-usam-text-secondary">{hint}</div>}
      <input type="file" accept="image/*" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f.name); }} />
    </label>
  );
}
