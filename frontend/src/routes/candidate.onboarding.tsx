import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft, ChevronRight, CheckCircle2, Upload, Search, Sparkles,
} from "lucide-react";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useUIStore } from "@/stores/useUIStore";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamInput } from "@/components/usam/UsamInput";
import { UsamTextarea } from "@/components/usam/UsamInput";
import { MatchScoreRing } from "@/components/usam/MatchScoreRing";
import { UsamLogo } from "@/assets/logo/usam-logo";
import { MOCK_COMPANIES } from "@/data/companies";

export const Route = createFileRoute("/candidate/onboarding")({
  head: () => ({ meta: [{ title: "Onboarding — USAM" }] }),
  component: CandidateOnboarding,
});

const SKILL_GROUPS: Record<string, string[]> = {
  Development: ["JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Python", "Java", "C++", "Docker", "Kubernetes"],
  Data: ["SQL", "PostgreSQL", "MongoDB", "Pandas", "NumPy", "Tableau", "Power BI", "TensorFlow", "PyTorch"],
  Marketing: ["SEO", "Content Writing", "Social Media", "Marketing Strategy", "Arabic Copywriting"],
  Business: ["Project Management", "Agile/Scrum", "Financial Modeling", "Negotiation", "Public Speaking"],
  Design: ["Figma", "Photoshop", "UX Research", "Product Strategy"],
};
const TOP_DEMAND = ["React", "Python", "SQL", "Figma", "Project Management"];
const CAREER_GOALS = [
  "Software Engineering", "Product", "Marketing", "Data Science", "Finance",
  "HR", "Consulting", "Healthcare", "Education", "Business Development", "Design",
];
const INDUSTRIES = ["Technology", "Finance", "Consulting", "Healthcare", "Retail", "Telecom", "Education", "Logistics"];

function CandidateOnboarding() {
  const navigate = useNavigate();
  const profile = useCandidateStore((s) => s.profile);
  const updateProfile = useCandidateStore((s) => s.updateProfile);
  const saveCompany = useCandidateStore((s) => s.saveCompany);
  const addToast = useUIStore((s) => s.addToast);

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);

  const [headline, setHeadline] = useState(profile?.bio?.split("\n")[0] ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [skills, setSkills] = useState<string[]>(profile?.skills ?? []);
  const [query, setQuery] = useState("");
  const [goals, setGoals] = useState<string[]>(profile?.careerGoals ?? []);
  const [jobType, setJobType] = useState<"fulltime" | "internship" | "both">("both");
  const [location, setLocation] = useState<"remote" | "onsite" | "hybrid" | "any">("any");
  const [industries, setIndustries] = useState<string[]>(profile?.preferences?.industries ?? []);
  const [selectedCos, setSelectedCos] = useState<string[]>([]);
  const [cvName, setCvName] = useState(profile?.cvFileName ?? "");

  const total = 5;
  const finalScore = useMemo(() => {
    let s = 20;
    if (headline) s += 10;
    if (bio) s += 5;
    if (skills.length >= 5) s += 20;
    if (goals.length > 0) s += 10;
    if (selectedCos.length > 0) s += 10;
    if (cvName) s += 25;
    return Math.min(s, 100);
  }, [headline, bio, skills.length, goals.length, selectedCos.length, cvName]);

  const persist = () => {
    updateProfile({
      bio: bio || headline,
      skills,
      careerGoals: goals,
      cvFileName: cvName || undefined,
      preferences: {
        jobTypes: jobType === "both" ? ["full-time", "internship"] : jobType === "fulltime" ? ["full-time"] : ["internship"],
        workStyle: location === "any" ? ["remote", "onsite", "hybrid"] : [location as "remote" | "onsite" | "hybrid"],
        locations: profile?.preferences?.locations ?? [],
        industries,
      },
    });
    selectedCos.forEach(saveCompany);
  };

  const goNext = () => {
    setDirection(1);
    if (step === total) {
      persist();
      addToast({ title: "Profile updated", variant: "success" });
      navigate({ to: "/candidate/profile" });
      return;
    }
    setStep((s) => s + 1);
  };
  const goBack = () => {
    setDirection(-1);
    setStep((s) => Math.max(1, s - 1));
  };

  const filtered = Object.entries(SKILL_GROUPS).map(([group, list]) => [
    group,
    list.filter((s) => s.toLowerCase().includes(query.toLowerCase())),
  ] as const);

  return (
    <main className="min-h-screen bg-usam-bg-soft">
      <header className="border-b border-usam-border bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <UsamLogo className="h-8 w-auto" />
          <button onClick={() => navigate({ to: "/candidate" })}
            className="text-sm text-usam-text-secondary hover:text-usam-primary">
            Skip for now
          </button>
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

        <div className="relative mt-8 overflow-hidden">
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
                  <Header title="What's your professional headline?" subtitle="A one-line summary that recruiters see first." />
                  <UsamInput label="Headline" maxLength={100} value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="CS Student at Cairo University | Frontend Developer in Training"
                    helper={`${headline.length}/100`} />
                  <UsamTextarea label="Brief introduction (optional)" maxLength={300}
                    value={bio} onChange={(e) => setBio(e.target.value)} rows={4}
                    helper={`${bio.length}/300`} />
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <Header title="Your skills" subtitle={`${skills.length}/5 skills added`} />
                  <div className="rounded-xl border border-usam-gold/30 bg-usam-gold/[0.06] p-4">
                    <div className="text-xs font-semibold uppercase tracking-wider text-usam-gold">
                      Most in-demand at this fair
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {TOP_DEMAND.map((s) => (
                        <button key={s} type="button" onClick={() => toggle(skills, s, setSkills)}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                            skills.includes(s)
                              ? "border-usam-primary bg-usam-primary text-white"
                              : "border-usam-gold/40 bg-white text-usam-text-primary hover:border-usam-primary"
                          }`}>
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-usam-text-secondary" />
                    <input value={query} onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search skills…"
                      className="h-10 w-full rounded-lg border border-usam-border bg-white pl-9 pr-3 text-sm outline-none focus:border-usam-primary" />
                  </div>
                  <div className="space-y-4 max-h-80 overflow-auto rounded-lg border border-usam-border bg-usam-bg-soft p-4">
                    {filtered.map(([group, list]) => list.length > 0 && (
                      <div key={group}>
                        <div className="text-xs font-semibold uppercase tracking-wider text-usam-text-secondary">{group}</div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {list.map((s) => (
                            <button key={s} type="button" onClick={() => toggle(skills, s, setSkills)}
                              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                                skills.includes(s)
                                  ? "border-usam-primary bg-usam-primary text-white"
                                  : "border-usam-border bg-white text-usam-text-secondary hover:border-usam-primary/50"
                              }`}>
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-6">
                  <Header title="Career goals & preferences" />
                  <div>
                    <Label>Career goals</Label>
                    <ChipGroup options={CAREER_GOALS} value={goals} onChange={setGoals} multi />
                  </div>
                  <div>
                    <Label>What I'm looking for</Label>
                    <SegmentedControl
                      value={jobType}
                      onChange={(v) => setJobType(v as typeof jobType)}
                      options={[
                        { id: "fulltime", label: "Full-time" },
                        { id: "internship", label: "Internship" },
                        { id: "both", label: "Both" },
                      ]}
                    />
                  </div>
                  <div>
                    <Label>Location preference</Label>
                    <SegmentedControl
                      value={location}
                      onChange={(v) => setLocation(v as typeof location)}
                      options={[
                        { id: "remote", label: "Remote" },
                        { id: "onsite", label: "Onsite" },
                        { id: "hybrid", label: "Hybrid" },
                        { id: "any", label: "Any" },
                      ]}
                    />
                  </div>
                  <div>
                    <Label>Industries of interest</Label>
                    <ChipGroup options={INDUSTRIES} value={industries} onChange={setIndustries} multi />
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-5">
                  <Header title="Companies you're excited about"
                    subtitle={`Pick up to 5. These will be your priority booths on the fair map. ${selectedCos.length}/5 selected`} />
                  <div className="grid gap-3 sm:grid-cols-2">
                    {MOCK_COMPANIES.map((c) => {
                      const active = selectedCos.includes(c.id);
                      const disabled = !active && selectedCos.length >= 5;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          disabled={disabled}
                          onClick={() =>
                            setSelectedCos((curr) =>
                              active ? curr.filter((x) => x !== c.id) : [...curr, c.id],
                            )
                          }
                          className={`relative flex items-center gap-3 rounded-xl border-2 p-4 text-left transition ${
                            active
                              ? "border-usam-primary bg-usam-primary/[0.04]"
                              : disabled
                                ? "border-usam-border bg-usam-bg-soft opacity-50"
                                : "border-usam-border bg-white hover:border-usam-primary/50"
                          }`}
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-usam-primary/10 text-sm font-bold text-usam-primary">
                            {c.name.charAt(0)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate font-medium text-usam-text-primary">{c.name}</div>
                            <div className="truncate text-xs text-usam-text-secondary">{c.industry ?? ""}</div>
                          </div>
                          {active && <CheckCircle2 className="h-5 w-5 text-usam-primary" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-6 text-center">
                  <Header title="You're ready for the fair" centered />
                  {!cvName && <DropZone fileName={cvName} onPick={setCvName} />}
                  {cvName && (
                    <div className="mx-auto inline-flex items-center gap-2 rounded-lg bg-usam-success/10 px-4 py-2 text-sm font-medium text-usam-success">
                      <CheckCircle2 className="h-4 w-4" /> CV uploaded: {cvName}
                    </div>
                  )}
                  <div className="mx-auto w-fit">
                    <MatchScoreRing score={finalScore} size="lg" />
                  </div>
                  <p className="text-sm text-usam-text-secondary">
                    Your profile is ready for the fair. You can keep refining it from your profile page.
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <button type="button" onClick={goBack} disabled={step === 1}
            className="inline-flex items-center gap-1 text-sm font-medium text-usam-text-secondary disabled:opacity-40">
            <ChevronLeft className="h-4 w-4" /> Back
          </button>
          <UsamButton onClick={goNext} variant="primary"
            rightIcon={step === total ? Sparkles : ChevronRight}>
            {step === total ? "Go to My Profile" : "Continue"}
          </UsamButton>
        </div>
      </div>
    </main>
  );
}

function toggle<T>(curr: T[], val: T, set: (v: T[]) => void) {
  set(curr.includes(val) ? curr.filter((x) => x !== val) : [...curr, val]);
}

function Header({ title, subtitle, centered }: { title: string; subtitle?: string; centered?: boolean }) {
  return (
    <div className={centered ? "text-center" : ""}>
      <h2 className="font-display text-2xl font-semibold text-usam-text-primary"
        style={{ fontFamily: "var(--font-display)" }}>{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-usam-text-secondary">{subtitle}</p>}
    </div>
  );
}
function Label({ children }: { children: React.ReactNode }) {
  return <div className="mb-2 text-sm font-medium text-usam-text-primary">{children}</div>;
}
function ChipGroup({
  options, value, onChange,
}: { options: string[]; value: string[]; onChange: (v: string[]) => void; multi?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = value.includes(o);
        return (
          <button key={o} type="button" onClick={() => toggle(value, o, onChange)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              active
                ? "border-usam-primary bg-usam-primary text-white"
                : "border-usam-border bg-white text-usam-text-secondary hover:border-usam-primary/50"
            }`}>
            {o}
          </button>
        );
      })}
    </div>
  );
}
function SegmentedControl({
  value, onChange, options,
}: { value: string; onChange: (v: string) => void; options: { id: string; label: string }[] }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-lg border border-usam-border bg-white p-1">
      {options.map((o) => (
        <button key={o.id} type="button" onClick={() => onChange(o.id)}
          className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
            value === o.id ? "bg-usam-primary text-white" : "text-usam-text-secondary hover:text-usam-primary"
          }`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
function DropZone({ fileName, onPick }: { fileName: string; onPick: (name: string) => void }) {
  return (
    <label className="mx-auto flex max-w-md cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-usam-border bg-usam-bg-soft py-8 text-center hover:border-usam-primary">
      <Upload className="h-6 w-6 text-usam-primary" />
      <div className="text-sm font-medium text-usam-text-primary">
        {fileName || "Upload your CV"}
      </div>
      <input type="file" accept=".pdf,.doc,.docx" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f.name); }} />
    </label>
  );
}
