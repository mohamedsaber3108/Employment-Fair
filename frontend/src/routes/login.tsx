import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, User as UserIcon, Building2, Settings, ArrowRight, CheckCircle } from "lucide-react";
import { z } from "zod";
import { useAuthStore } from "@/stores/useAuthStore";
import { useUIStore } from "@/stores/useUIStore";
import { UsamButton } from "@/components/usam/UsamButton";
import { ValidatedField } from "@/components/common/ValidatedField";
import { useFormErrorScroll } from "@/hooks/useFormErrorScroll";
import { UsamLogo } from "@/assets/logo/usam-logo";
import { UsamPattern } from "@/assets/patterns/UsamPattern";
import type { UserRole } from "@/types";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in — USAM Implement Fair" },
      { name: "description", content: "Sign in to USAM — the operating system for employment fairs." },
    ],
  }),
  component: LoginPage,
});

const ROTATING_STATS = [
  "1,247 students registered for the upcoming fair",
  "142 employers confirmed for Implement Fair · Spring Edition 2026",
  "12 live sessions on the main stage this week",
  "3,200+ matches generated across past fairs",
];

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address")
    .max(255, "Email is too long"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters")
    .max(128, "Password is too long"),
});

type FieldErrors = { email?: string | null; password?: string | null };

function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const demoLogin = useAuthStore((s) => s.demoLogin);
  const isLoading = useAuthStore((s) => s.isLoading);
  const addToast = useUIStore((s) => s.addToast);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [statIdx, setStatIdx] = useState(0);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<{ email: boolean; password: boolean }>({
    email: false,
    password: false,
  });
  const [shakeKey, setShakeKey] = useState(0);
  const [signedIn, setSignedIn] = useState(false);
  const submittedOnce = useRef(false);

  const { formRef, scrollToFirstError } = useFormErrorScroll();

  useEffect(() => {
    const t = setInterval(() => setStatIdx((i) => (i + 1) % ROTATING_STATS.length), 4500);
    return () => clearInterval(t);
  }, []);

  // Live-clear errors as the user types (after first submit attempt or on blur).
  useEffect(() => {
    if (!submittedOnce.current && !touched.email && !touched.password) return;
    const result = loginSchema.safeParse({ email, password });
    if (result.success) {
      setErrors({});
      return;
    }
    const fe = result.error.flatten().fieldErrors;
    setErrors({
      email: touched.email || submittedOnce.current ? fe.email?.[0] ?? null : null,
      password: touched.password || submittedOnce.current ? fe.password?.[0] ?? null : null,
    });
  }, [email, password, touched]);

  const goHome = (role: UserRole) =>
    navigate({
      to:
        role === "candidate" ? "/candidate" : role === "employer" ? "/employer" : "/admin/overview",
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    submittedOnce.current = true;
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const fe = result.error.flatten().fieldErrors;
      setErrors({
        email: fe.email?.[0] ?? null,
        password: fe.password?.[0] ?? null,
      });
      setShakeKey((k) => k + 1);
      requestAnimationFrame(() => scrollToFirstError());
      addToast({ title: "Please fix the highlighted fields", variant: "error" });
      return;
    }
    setErrors({});
    await login(result.data.email, "candidate");
    setSignedIn(true);
    addToast({
      title: "Welcome back",
      body: "Signed in — taking you to your dashboard…",
      variant: "success",
    });
    // brief pause so the inline success state is visible before navigating
    window.setTimeout(() => goHome("candidate"), 700);
  };

  const doDemo = (role: UserRole) => {
    demoLogin(role);
    goHome(role);
  };

  const emailValid = !errors.email && email.length > 0 && (touched.email || submittedOnce.current);
  const passwordValid =
    !errors.password && password.length > 0 && (touched.password || submittedOnce.current);

  return (
    <main className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left brand panel */}
      <aside className="relative hidden overflow-hidden bg-usam-bg-darkest text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <UsamPattern className="absolute inset-0 opacity-[0.08]" />
        <div className="relative">
          <UsamLogo variant="white" className="h-12 w-auto" />
          <p
            className="mt-4 text-sm tracking-wide text-white/60"
            style={{ fontFamily: "var(--font-body)" }}
          >
            Employment Fair Operating System
          </p>
        </div>
        <div className="relative max-w-md">
          <div className="text-xs uppercase tracking-[0.2em] text-usam-gold/80">Live now</div>
          <AnimatePresence mode="wait">
            <motion.p
              key={statIdx}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="mt-3 font-display text-2xl leading-snug"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {ROTATING_STATS[statIdx]}
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="relative text-xs text-white/40">© USAM · Run the fair, not the chaos.</div>
      </aside>

      {/* Right form */}
      <section className="flex items-center justify-center bg-white px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <UsamLogo className="h-10 w-auto" />
          </div>
          <h1
            className="font-display text-3xl font-semibold text-usam-text-primary"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-usam-text-secondary">
            Sign in to your USAM account.
          </p>

          <form
            ref={formRef}
            onSubmit={handleSubmit}
            noValidate
            className="mt-8 space-y-4"
            key={shakeKey}
          >
            <ValidatedField
              label="Email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              error={errors.email ?? undefined}
              valid={emailValid}
            />

            <div className="relative">
              <ValidatedField
                label="Password"
                type={showPw ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                error={errors.password ?? undefined}
                valid={passwordValid}
                // Reserve room on the end for both the validity icon and the eye toggle.
                className={errors.password || passwordValid ? "pe-16" : "pe-10"}
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className={`absolute top-[34px] flex h-10 w-8 items-center justify-center text-usam-text-secondary transition hover:text-usam-primary ${
                  errors.password || passwordValid ? "end-9" : "end-2"
                }`}
                aria-label={showPw ? "Hide password" : "Show password"}
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-usam-text-secondary">
                <input
                  type="checkbox"
                  checked={keepSignedIn}
                  onChange={(e) => setKeepSignedIn(e.target.checked)}
                  className="h-4 w-4 rounded border-usam-border accent-usam-primary"
                />
                Keep me signed in
              </label>
              <Link to="/forgot-password" className="text-usam-primary hover:underline">
                Forgot your password?
              </Link>
            </div>

            {signedIn ? (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center justify-center gap-2 rounded-lg border border-usam-success/30 bg-usam-success/[0.06] px-4 py-3 text-sm font-medium text-usam-success"
              >
                <CheckCircle className="h-4 w-4" aria-hidden />
                Signed in — taking you to your dashboard…
              </div>
            ) : (
              <UsamButton type="submit" variant="primary" fullWidth loading={isLoading}>
                Log in
              </UsamButton>
            )}
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-usam-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-3 text-xs uppercase tracking-wider text-usam-text-secondary">
                or continue with a demo account
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <DemoButton icon={UserIcon} label="Continue as Student" onClick={() => doDemo("candidate")} />
            <DemoButton icon={Building2} label="Continue as Employer" onClick={() => doDemo("employer")} />
            <DemoButton icon={Settings} label="Continue as Organizer" onClick={() => doDemo("organizer")} />
          </div>

          <p className="mt-8 text-center text-sm text-usam-text-secondary">
            No account yet?{" "}
            <Link to="/register" className="font-semibold text-usam-primary hover:underline">
              Register free
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

function DemoButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof UserIcon;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center justify-between rounded-lg border border-usam-border bg-white px-4 py-3 text-left text-sm font-medium text-usam-text-primary transition hover:border-usam-primary hover:bg-usam-primary/[0.03]"
    >
      <span className="flex items-center gap-3">
        <Icon className="h-4 w-4 text-usam-primary" />
        {label}
        <span className="rounded-full bg-usam-gold/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-usam-gold">
          Demo
        </span>
      </span>
      <ArrowRight className="h-4 w-4 text-usam-text-secondary transition group-hover:translate-x-0.5 group-hover:text-usam-primary" />
    </button>
  );
}
