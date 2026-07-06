import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User as UserIcon,
  Building2,
  Check,
  CheckCircle2,
  Upload,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { z } from "zod";
import { useAuthStore } from "@/stores/useAuthStore";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useUIStore } from "@/stores/useUIStore";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamInput } from "@/components/usam/UsamInput";
import { ValidatedField } from "@/components/common/ValidatedField";
import { UsamLogo } from "@/assets/logo/usam-logo";
import { MatchScoreRing } from "@/components/usam/MatchScoreRing";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Register — USAM Implement Fair" },
      { name: "description", content: "Create your free USAM account as a student or employer." },
    ],
  }),
  component: RegisterPage,
});

const UNIVERSITIES = [
  "Cairo University",
  "American University in Cairo",
  "Ain Shams University",
  "Alexandria University",
  "German University in Cairo",
  "King Saud University",
  "King Abdulaziz University",
  "American University of Beirut",
  "University of Jordan",
  "Other",
];
const MAJORS = ["Computer Science", "Engineering", "Business", "Marketing", "Data Science", "Finance", "Other"];
const GRAD_YEARS = ["2024", "2025", "2026", "2027"];
const INDUSTRIES = ["Technology", "Finance", "Consulting", "Healthcare", "Retail", "Logistics", "Telecom", "Education", "Other"];
const COMPANY_SIZES = ["1–10", "11–50", "51–200", "201–1,000", "1,000+"];
const HEARD_FROM = ["University career office", "LinkedIn", "Twitter", "Colleague", "Previous fair", "Other"];
const CAREER_GOALS = [
  "Software Engineering", "Product", "Marketing", "Data Science", "Finance",
  "HR", "Consulting", "Healthcare", "Education", "Business Development", "Design", "Other",
];
const SKILLS = [
  "JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Python", "Java", "C++", "SQL", "MongoDB",
  "PostgreSQL", "Figma", "Photoshop", "Tailwind CSS", "GraphQL", "REST APIs", "Docker", "Kubernetes",
  "AWS", "GCP", "Azure", "TensorFlow", "PyTorch", "Pandas", "NumPy", "Tableau", "Power BI", "Excel",
  "Marketing Strategy", "SEO", "Content Writing", "Social Media", "Public Speaking", "Negotiation",
  "Project Management", "Agile/Scrum", "UX Research", "Product Strategy", "Financial Modeling", "Arabic Copywriting",
];
const FAIRS = [
  { id: "ev_2025_main", label: "Implement Fair · Spring Edition 2026" },
  { id: "ev_2025_tech", label: "USAM Tech Summit 2025" },
];
const TIERS = [
  { id: "basic", label: "Basic", price: "Free", features: ["Listed booth", "Up to 2 recruiters", "Standard placement"] },
  { id: "featured", label: "Featured", price: "Boosted", features: ["Highlighted booth", "Up to 5 recruiters", "Priority in search"] },
  { id: "premium", label: "Premium", price: "Sponsor", features: ["Premium booth + cover", "Unlimited recruiters", "Stage session slot"] },
];

type Role = "student" | "employer";

function RegisterPage() {
  const navigate = useNavigate();
  const demoLogin = useAuthStore((s) => s.demoLogin);
  const updateProfile = useCandidateStore((s) => s.updateProfile);
  const addToast = useUIStore((s) => s.addToast);

  const [step, setStep] = useState(1);
  const [role, setRole] = useState<Role | null>(null);

  // student fields
  const [sFullName, setSFullName] = useState("");
  const [sFullNameAr, setSFullNameAr] = useState("");
  const [sEmail, setSEmail] = useState("");
  const [sPassword, setSPassword] = useState("");
  const [sConfirm, setSConfirm] = useState("");
  const [sUniversity, setSUniversity] = useState("");
  const [sMajor, setSMajor] = useState("");
  const [sGradYear, setSGradYear] = useState("");
  const [sLang, setSLang] = useState<"en" | "ar">("en");
  const [sCvName, setSCvName] = useState("");
  const [sSkills, setSSkills] = useState<string[]>([]);
  const [sGoals, setSGoals] = useState<string[]>([]);
  const [sSkillQuery, setSSkillQuery] = useState("");

  // employer fields
  const [eCompany, setECompany] = useState("");
  const [eIndustry, setEIndustry] = useState("");
  const [eSize, setESize] = useState("");
  const [eYourName, setEYourName] = useState("");
  const [eYourTitle, setEYourTitle] = useState("");
  const [eWorkEmail, setEWorkEmail] = useState("");
  const [ePhone, setEPhone] = useState("");
  const [eHeard, setEHeard] = useState("");
  const [eFair, setEFair] = useState(FAIRS[0].id);
  const [eTier, setETier] = useState("basic");
  const [eRecruiters, setERecruiters] = useState("2");
  const [eAgree, setEAgree] = useState(false);

  const maxStep = 4;

  const studentScore = useMemo(() => {
    let s = 0;
    if (sFullName) s += 15;
    if (sEmail) s += 10;
    if (sUniversity && sMajor && sGradYear) s += 15;
    if (sCvName) s += 30;
    if (sSkills.length >= 5) s += 20;
    if (sGoals.length > 0) s += 10;
    return Math.min(s, 100);
  }, [sFullName, sEmail, sUniversity, sMajor, sGradYear, sCvName, sSkills.length, sGoals.length]);

  // ---- Validation (Step 2) -------------------------------------------------
  const studentStep2Schema = z
    .object({
      sFullName: z.string().trim().min(1, "Full name is required").max(120, "Too long"),
      sEmail: z.string().trim().min(1, "Email is required").email("Enter a valid email"),
      sPassword: z.string().min(6, "Min 6 characters").max(128, "Too long"),
      sConfirm: z.string().min(1, "Please confirm your password"),
      sUniversity: z.string().min(1, "Select your university"),
      sMajor: z.string().min(1, "Select your major"),
      sGradYear: z.string().min(1, "Select graduation year"),
    })
    .refine((v) => v.sPassword === v.sConfirm, {
      path: ["sConfirm"],
      message: "Passwords don't match",
    });

  const employerStep2Schema = z.object({
    eCompany: z.string().trim().min(1, "Company name is required").max(160, "Too long"),
    eIndustry: z.string().min(1, "Select an industry"),
    eSize: z.string().min(1, "Select a company size"),
    eYourName: z.string().trim().min(1, "Your name is required").max(120, "Too long"),
    eYourTitle: z.string().trim().min(1, "Your title is required").max(120, "Too long"),
    eWorkEmail: z.string().trim().min(1, "Work email is required").email("Enter a valid email"),
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [shakeKey, setShakeKey] = useState(0);
  const submitAttempted = useRef(false);
  const stepFormRef = useRef<HTMLDivElement | null>(null);

  const markTouched = (name: string) =>
    setTouched((t) => (t[name] ? t : { ...t, [name]: true }));

  const validateCurrentStep = (): boolean => {
    if (step === 1) return !!role;
    if (step === 2 && role === "student") {
      const result = studentStep2Schema.safeParse({
        sFullName, sEmail, sPassword, sConfirm, sUniversity, sMajor, sGradYear,
      });
      if (result.success) {
        setFieldErrors({});
        return true;
      }
      const fe = result.error.flatten().fieldErrors;
      const errs: Record<string, string> = {};
      for (const [k, v] of Object.entries(fe)) if (v?.[0]) errs[k] = v[0];
      setFieldErrors(errs);
      return false;
    }
    if (step === 2 && role === "employer") {
      const result = employerStep2Schema.safeParse({
        eCompany, eIndustry, eSize, eYourName, eYourTitle, eWorkEmail,
      });
      if (result.success) {
        setFieldErrors({});
        return true;
      }
      const fe = result.error.flatten().fieldErrors;
      const errs: Record<string, string> = {};
      for (const [k, v] of Object.entries(fe)) if (v?.[0]) errs[k] = v[0];
      setFieldErrors(errs);
      return false;
    }
    if (step === 3 && role === "employer") return eAgree;
    return true;
  };

  // Live-clear errors as the user types (after first attempt or blur).
  useEffect(() => {
    if (!submitAttempted.current) return;
    validateCurrentStep();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    sFullName, sEmail, sPassword, sConfirm, sUniversity, sMajor, sGradYear,
    eCompany, eIndustry, eSize, eYourName, eYourTitle, eWorkEmail,
  ]);

  const scrollToFirstError = () => {
    const root = stepFormRef.current;
    if (!root) return;
    const first = root.querySelector<HTMLElement>('[data-invalid="true"]');
    if (!first) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    first.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    first.querySelector<HTMLElement>("input, textarea, select")?.focus({ preventScroll: true });
  };

  const next = () => {
    submitAttempted.current = true;
    if (!validateCurrentStep()) {
      setShakeKey((k) => k + 1);
      requestAnimationFrame(() => scrollToFirstError());
      addToast({ title: "Please fix the highlighted fields", variant: "error" });
      return;
    }
    if (step === 3 && role === "student") {
      updateProfile({
        name: sFullName,
        university: sUniversity,
        major: sMajor,
        graduationYear: Number(sGradYear),
        skills: sSkills,
        careerGoals: sGoals,
        cvFileName: sCvName || undefined,
      });
    }
    // Reset per-step validation state on advance.
    submitAttempted.current = false;
    setFieldErrors({});
    setTouched({});
    setStep((s) => Math.min(s + 1, maxStep));
  };
  const back = () => setStep((s) => Math.max(s - 1, 1));

  const finish = () => {
    if (role === "student") {
      demoLogin("candidate");
      navigate({ to: "/candidate/profile" });
    } else {
      demoLogin("employer");
      navigate({ to: "/employer" });
    }
  };

  const filteredSkills = SKILLS.filter((s) =>
    s.toLowerCase().includes(sSkillQuery.toLowerCase()),
  );

  return (
    <main className="min-h-screen bg-usam-bg-soft">
      <header className="border-b border-usam-border bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link to="/" aria-label="USAM home">
            <UsamLogo className="h-8 w-auto" />
          </Link>
          <Link to="/login" className="text-sm font-semibold text-usam-primary hover:underline">
            Already have an account? Log in
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 py-10">
        <ProgressBar step={step} total={maxStep} />

        <AnimatePresence mode="wait">
          <motion.div
            key={`${step}-${shakeKey}`}
            ref={stepFormRef}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25 }}
            className="mt-8 rounded-2xl border border-usam-border bg-white p-8 shadow-usam-sm"
          >
            {step === 1 && (
              <Step1Role role={role} setRole={setRole} />
            )}

            {step === 2 && role === "student" && (
              <div className="space-y-5">
                <StepHeader title="Tell us about you" subtitle="Free — always." />
                <div className="grid gap-4 sm:grid-cols-2">
                  <ValidatedField label="Full name (English)" value={sFullName}
                    onChange={(e) => setSFullName(e.target.value)}
                    onBlur={() => markTouched("sFullName")}
                    error={fieldErrors.sFullName}
                    valid={!fieldErrors.sFullName && sFullName.length > 0 && (touched.sFullName || submitAttempted.current)} />
                  <UsamInput label="Full name (Arabic, optional)" value={sFullNameAr}
                    onChange={(e) => setSFullNameAr(e.target.value)} dir="rtl" />
                  <ValidatedField label="Email" type="email" value={sEmail}
                    onChange={(e) => setSEmail(e.target.value)}
                    onBlur={() => markTouched("sEmail")}
                    error={fieldErrors.sEmail}
                    valid={!fieldErrors.sEmail && sEmail.length > 0 && (touched.sEmail || submitAttempted.current)} />
                  <div />
                  <ValidatedField label="Password" type="password" value={sPassword}
                    onChange={(e) => setSPassword(e.target.value)}
                    onBlur={() => markTouched("sPassword")}
                    error={fieldErrors.sPassword}
                    valid={!fieldErrors.sPassword && sPassword.length >= 6 && (touched.sPassword || submitAttempted.current)}
                    hint="Min 6 characters" />
                  <ValidatedField label="Confirm password" type="password" value={sConfirm}
                    onChange={(e) => setSConfirm(e.target.value)}
                    onBlur={() => markTouched("sConfirm")}
                    error={fieldErrors.sConfirm}
                    valid={!fieldErrors.sConfirm && sConfirm.length > 0 && sConfirm === sPassword && (touched.sConfirm || submitAttempted.current)} />
                  <Select label="University" value={sUniversity} onChange={setSUniversity} options={UNIVERSITIES} error={fieldErrors.sUniversity} />
                  <Select label="Major" value={sMajor} onChange={setSMajor} options={MAJORS} error={fieldErrors.sMajor} />
                  <Select label="Graduation year" value={sGradYear} onChange={setSGradYear} options={GRAD_YEARS} error={fieldErrors.sGradYear} />
                  <div>
                    <label className="block text-sm font-medium text-usam-text-primary">Language preference</label>
                    <div className="mt-1.5 inline-flex rounded-lg border border-usam-border bg-white p-1">
                      {(["en", "ar"] as const).map((l) => (
                        <button key={l} type="button" onClick={() => setSLang(l)}
                          className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                            sLang === l ? "bg-usam-primary text-white" : "text-usam-text-secondary"
                          }`}>
                          {l === "en" ? "English" : "Arabic"}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && role === "employer" && (
              <div className="space-y-5">
                <StepHeader title="Tell us about your company" subtitle="We'll review your booth application after this." />
                <div className="grid gap-4 sm:grid-cols-2">
                  <ValidatedField label="Company name" value={eCompany}
                    onChange={(e) => setECompany(e.target.value)}
                    onBlur={() => markTouched("eCompany")}
                    error={fieldErrors.eCompany}
                    valid={!fieldErrors.eCompany && eCompany.length > 0 && (touched.eCompany || submitAttempted.current)} />
                  <Select label="Industry" value={eIndustry} onChange={setEIndustry} options={INDUSTRIES} error={fieldErrors.eIndustry} />
                  <Select label="Company size" value={eSize} onChange={setESize} options={COMPANY_SIZES} error={fieldErrors.eSize} />
                  <div />
                  <ValidatedField label="Your name" value={eYourName}
                    onChange={(e) => setEYourName(e.target.value)}
                    onBlur={() => markTouched("eYourName")}
                    error={fieldErrors.eYourName}
                    valid={!fieldErrors.eYourName && eYourName.length > 0 && (touched.eYourName || submitAttempted.current)} />
                  <ValidatedField label="Your title" value={eYourTitle}
                    onChange={(e) => setEYourTitle(e.target.value)}
                    onBlur={() => markTouched("eYourTitle")}
                    error={fieldErrors.eYourTitle}
                    valid={!fieldErrors.eYourTitle && eYourTitle.length > 0 && (touched.eYourTitle || submitAttempted.current)} />
                  <ValidatedField label="Work email" type="email" value={eWorkEmail}
                    onChange={(e) => setEWorkEmail(e.target.value)}
                    onBlur={() => markTouched("eWorkEmail")}
                    error={fieldErrors.eWorkEmail}
                    valid={!fieldErrors.eWorkEmail && eWorkEmail.length > 0 && (touched.eWorkEmail || submitAttempted.current)} />
                  <UsamInput label="Phone" value={ePhone} onChange={(e) => setEPhone(e.target.value)} />
                  <Select label="How did you hear about USAM?" value={eHeard} onChange={setEHeard} options={HEARD_FROM} />
                </div>
              </div>
            )}


            {step === 3 && role === "student" && (
              <div className="space-y-6">
                <StepHeader title="Quick profile setup" subtitle="You can skip this — it takes 2 minutes." />
                <DropZone fileName={sCvName} onPick={setSCvName} />
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-usam-text-primary">Skills</label>
                    <span className="text-xs text-usam-text-secondary">
                      {sSkills.length}/5 recommended
                    </span>
                  </div>
                  <input
                    placeholder="Search skills…"
                    value={sSkillQuery}
                    onChange={(e) => setSSkillQuery(e.target.value)}
                    className="mt-2 h-9 w-full rounded-lg border border-usam-border bg-white px-3 text-sm outline-none focus:border-usam-primary"
                  />
                  <div className="mt-3 flex max-h-56 flex-wrap gap-2 overflow-auto rounded-lg border border-usam-border bg-usam-bg-soft p-3">
                    {filteredSkills.map((skill) => {
                      const active = sSkills.includes(skill);
                      return (
                        <button
                          key={skill}
                          type="button"
                          onClick={() =>
                            setSSkills((curr) =>
                              active ? curr.filter((s) => s !== skill) : [...curr, skill],
                            )
                          }
                          className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                            active
                              ? "border-usam-primary bg-usam-primary text-white"
                              : "border-usam-border bg-white text-usam-text-secondary hover:border-usam-primary/50"
                          }`}
                        >
                          {skill}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-usam-text-primary">Career goals</label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {CAREER_GOALS.map((g) => {
                      const active = sGoals.includes(g);
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() =>
                            setSGoals((curr) =>
                              active ? curr.filter((x) => x !== g) : [...curr, g],
                            )
                          }
                          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                            active
                              ? "border-usam-gold bg-usam-gold/20 text-usam-text-primary"
                              : "border-usam-border bg-white text-usam-text-secondary hover:border-usam-primary/50"
                          }`}
                        >
                          {g}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="text-sm font-medium text-usam-primary hover:underline"
                >
                  Skip — I'll complete this later
                </button>
              </div>
            )}

            {step === 3 && role === "employer" && (
              <div className="space-y-5">
                <StepHeader title="Event participation" subtitle="Tell us how you want to show up." />
                <Select label="Select a fair to participate in" value={eFair} onChange={setEFair}
                  options={FAIRS.map((f) => f.label)} valueMap={FAIRS.map((f) => [f.label, f.id])} />
                <div>
                  <label className="text-sm font-medium text-usam-text-primary">Preferred booth tier</label>
                  <div className="mt-2 grid gap-3 sm:grid-cols-3">
                    {TIERS.map((t) => {
                      const active = eTier === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setETier(t.id)}
                          className={`rounded-xl border p-4 text-left transition ${
                            active
                              ? "border-usam-primary bg-usam-primary/[0.04] shadow-usam-sm"
                              : "border-usam-border bg-white hover:border-usam-primary/50"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-display font-semibold text-usam-text-primary">{t.label}</span>
                            {active && <CheckCircle2 className="h-4 w-4 text-usam-primary" />}
                          </div>
                          <div className="mt-1 text-xs uppercase tracking-wider text-usam-gold">{t.price}</div>
                          <ul className="mt-2 space-y-1 text-xs text-usam-text-secondary">
                            {t.features.map((f) => (
                              <li key={f} className="flex items-start gap-1.5">
                                <Check className="mt-0.5 h-3 w-3 shrink-0 text-usam-primary" />
                                {f}
                              </li>
                            ))}
                          </ul>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <Select label="Number of recruiters attending" value={eRecruiters} onChange={setERecruiters}
                  options={Array.from({ length: 10 }, (_, i) => String(i + 1))} />
                <label className="flex items-start gap-2 text-sm text-usam-text-secondary">
                  <input type="checkbox" checked={eAgree} onChange={(e) => setEAgree(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-usam-border accent-usam-primary" />
                  <span>I agree to USAM's organizer terms and the participation agreement for this fair.</span>
                </label>
              </div>
            )}

            {step === 4 && role === "student" && (
              <StudentWelcome name={sFullName || "there"} score={studentScore} cvUploaded={!!sCvName}
                skillsCount={sSkills.length} onFinish={finish} />
            )}

            {step === 4 && role === "employer" && (
              <EmployerWelcome onFinish={finish} />
            )}

            <div className="mt-8 flex items-center justify-between">
              <button
                type="button"
                onClick={back}
                disabled={step === 1}
                className="inline-flex items-center gap-1 text-sm font-medium text-usam-text-secondary disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Back
              </button>
              {step < maxStep ? (
                <UsamButton onClick={next} variant="primary" rightIcon={ChevronRight}>
                  Continue
                </UsamButton>
              ) : null}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}

function ProgressBar({ step, total }: { step: number; total: number }) {
  const pct = (step / total) * 100;
  return (
    <div>
      <div className="flex items-center justify-between text-xs text-usam-text-secondary">
        <span>Step {step} of {total}</span>
        <span>{Math.round(pct)}%</span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-usam-border">
        <motion.div
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="h-full bg-usam-primary"
        />
      </div>
    </div>
  );
}

function StepHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div>
      <h2 className="font-display text-2xl font-semibold text-usam-text-primary"
        style={{ fontFamily: "var(--font-display)" }}>
        {title}
      </h2>
      {subtitle && <p className="mt-1 text-sm text-usam-text-secondary">{subtitle}</p>}
    </div>
  );
}

function Step1Role({
  role,
  setRole,
}: {
  role: "student" | "employer" | null;
  setRole: (r: "student" | "employer") => void;
}) {
  return (
    <div className="space-y-6">
      <StepHeader title="What brings you to USAM?" subtitle="Pick how you want to use the platform." />
      <div className="grid gap-4 sm:grid-cols-2">
        <RoleCard
          active={role === "student"}
          onClick={() => setRole("student")}
          icon={UserIcon}
          title="I'm a Student or Job Seeker"
          tag="Free — always"
        />
        <RoleCard
          active={role === "employer"}
          onClick={() => setRole("employer")}
          icon={Building2}
          title="I'm a Recruiter or Employer"
          tag="Register your company"
        />
      </div>
    </div>
  );
}

function RoleCard({
  active,
  onClick,
  icon: Icon,
  title,
  tag,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof UserIcon;
  title: string;
  tag: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative overflow-hidden rounded-2xl border-2 p-6 text-left transition ${
        active
          ? "border-usam-primary bg-usam-primary/[0.04] shadow-usam-md"
          : "border-usam-border bg-white hover:border-usam-primary/40"
      }`}
    >
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${
        active ? "bg-usam-primary text-white" : "bg-usam-primary/10 text-usam-primary"
      }`}>
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold text-usam-text-primary"
        style={{ fontFamily: "var(--font-display)" }}>
        {title}
      </h3>
      <p className="mt-1 text-sm text-usam-text-secondary">{tag}</p>
      {active && (
        <CheckCircle2 className="absolute right-4 top-4 h-5 w-5 text-usam-primary" />
      )}
    </button>
  );
}

function Select({
  label, value, onChange, options, valueMap, error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  valueMap?: [string, string][];
  error?: string;
}) {
  const toValue = (label: string) => valueMap?.find(([l]) => l === label)?.[1] ?? label;
  const toLabel = (v: string) => valueMap?.find(([, id]) => id === v)?.[0] ?? v;
  const hasError = Boolean(error);
  return (
    <label
      className="block"
      data-field-root
      data-invalid={hasError ? "true" : undefined}
    >
      <span className="block text-sm font-medium text-usam-text-primary">{label}</span>
      <select
        value={valueMap ? toLabel(value) : value}
        aria-invalid={hasError || undefined}
        onChange={(e) => onChange(valueMap ? toValue(e.target.value) : e.target.value)}
        className={`mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-sm text-usam-text-primary outline-none focus:ring-2 focus:ring-usam-primary-glow/40 ${
          hasError
            ? "border-usam-error focus:border-usam-error usam-field-shake"
            : "border-usam-border focus:border-usam-primary"
        }`}
      >
        <option value="">Select…</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
      {hasError && (
        <p role="alert" className="mt-1 text-xs font-medium text-usam-error">
          {error}
        </p>
      )}
    </label>
  );
}

function DropZone({ fileName, onPick }: { fileName: string; onPick: (name: string) => void }) {
  return (
    <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-usam-border bg-usam-bg-soft py-8 text-center transition hover:border-usam-primary hover:bg-usam-primary/[0.03]">
      <Upload className="h-6 w-6 text-usam-primary" />
      <div className="text-sm font-medium text-usam-text-primary">
        {fileName ? fileName : "Drop your CV here or click to browse"}
      </div>
      <div className="text-xs text-usam-text-secondary">PDF, DOC, DOCX · up to 10 MB</div>
      <input
        type="file"
        accept=".pdf,.doc,.docx"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onPick(f.name);
        }}
      />
    </label>
  );
}

function StudentWelcome({
  name, score, cvUploaded, skillsCount, onFinish,
}: {
  name: string;
  score: number;
  cvUploaded: boolean;
  skillsCount: number;
  onFinish: () => void;
}) {
  return (
    <div className="relative space-y-6 text-center">
      <Confetti />
      <div className="mx-auto w-fit">
        <MatchScoreRing score={score} size="lg" />
      </div>
      <div>
        <h2 className="font-display text-2xl font-semibold text-usam-text-primary"
          style={{ fontFamily: "var(--font-display)" }}>
          Welcome, {name}.
        </h2>
        <p className="mt-1 text-sm text-usam-text-secondary">
          Your profile is {score}% complete.
        </p>
      </div>
      <ul className="mx-auto max-w-sm space-y-2 text-left">
        <Checklist done={cvUploaded} label="Upload CV" points="+30 pts" />
        <Checklist done={skillsCount >= 5} label="Add 5 skills" points="+20 pts" />
        <Checklist done={false} label="Set career goals" points="+10 pts" />
      </ul>
      <div className="flex justify-center gap-3">
        <UsamButton variant="secondary" onClick={onFinish}>Explore the Fair</UsamButton>
        <UsamButton variant="primary" leftIcon={Sparkles} onClick={onFinish}>Complete My Profile</UsamButton>
      </div>
    </div>
  );
}

function Checklist({ done, label, points }: { done: boolean; label: string; points: string }) {
  return (
    <li className="flex items-center justify-between rounded-lg border border-usam-border bg-white px-4 py-2.5 text-sm">
      <span className="flex items-center gap-2">
        <span className={`flex h-5 w-5 items-center justify-center rounded-full ${
          done ? "bg-usam-success text-white" : "border border-usam-border bg-white"
        }`}>
          {done && <Check className="h-3 w-3" />}
        </span>
        <span className={done ? "text-usam-text-secondary line-through" : "text-usam-text-primary"}>
          {label}
        </span>
      </span>
      <span className="text-xs font-semibold text-usam-gold">{points}</span>
    </li>
  );
}

function EmployerWelcome({ onFinish }: { onFinish: () => void }) {
  return (
    <div className="space-y-6 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-usam-primary/10 text-usam-primary">
        <CheckCircle2 className="h-8 w-8" />
      </div>
      <div>
        <h2 className="font-display text-2xl font-semibold text-usam-text-primary"
          style={{ fontFamily: "var(--font-display)" }}>
          Your booth application has been submitted for review.
        </h2>
        <p className="mt-1 text-sm text-usam-text-secondary">Expected review time: 2 business days.</p>
      </div>
      <div className="mx-auto max-w-md rounded-xl border border-usam-border bg-usam-bg-soft p-5 text-left">
        <div className="text-xs font-semibold uppercase tracking-wider text-usam-text-secondary">While you wait</div>
        <ul className="mt-3 space-y-2 text-sm text-usam-text-primary">
          <li className="flex items-center gap-2"><Check className="h-4 w-4 text-usam-primary" /> Add team members</li>
          <li className="flex items-center gap-2"><Check className="h-4 w-4 text-usam-primary" /> Preview your booth setup</li>
          <li className="flex items-center gap-2"><Check className="h-4 w-4 text-usam-primary" /> Browse registered students</li>
        </ul>
      </div>
      <UsamButton variant="primary" onClick={onFinish}>Continue Setup</UsamButton>
    </div>
  );
}

function Confetti() {
  const pieces = Array.from({ length: 24 });
  const colors = ["#0a2d2b", "#c5a059", "#48a999", "#f4c879"];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {pieces.map((_, i) => (
        <motion.span
          key={i}
          initial={{ y: -20, x: `${50 + (Math.random() - 0.5) * 20}%`, opacity: 1, rotate: 0 }}
          animate={{
            y: 280,
            x: `${Math.random() * 100}%`,
            opacity: 0,
            rotate: Math.random() * 360,
          }}
          transition={{ duration: 1.4 + Math.random() * 0.8, ease: "easeOut" }}
          className="absolute h-2 w-2 rounded-sm"
          style={{ backgroundColor: colors[i % colors.length] }}
        />
      ))}
    </div>
  );
}
