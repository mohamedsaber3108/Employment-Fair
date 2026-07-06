import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { CheckCircle2, ArrowLeft, Mail, KeyRound } from "lucide-react";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamLogo } from "@/assets/logo/usam-logo";
import { UsamPattern } from "@/assets/patterns/UsamPattern";
import { ValidatedField } from "@/components/common/ValidatedField";
import { useFormErrorScroll } from "@/hooks/useFormErrorScroll";
import { useUIStore } from "@/stores/useUIStore";

type Search = { token?: string };

export const Route = createFileRoute("/forgot-password")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    token: typeof s.token === "string" ? s.token : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Reset your password — USAM" },
      { name: "description", content: "Request a password reset link or set a new password." },
    ],
  }),
  component: ForgotPasswordPage,
});

const emailSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address")
    .max(255, "Email is too long"),
});

const resetSchema = z
  .object({
    password: z
      .string()
      .min(8, "Use at least 8 characters")
      .max(128, "Password is too long"),
    confirm: z.string().min(1, "Please confirm your new password"),
  })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "Passwords don't match",
  });

function ForgotPasswordPage() {
  const { token } = useSearch({ from: "/forgot-password" });
  const mode: "request" | "reset" = token ? "reset" : "request";

  return (
    <main className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-usam-bg-darkest text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <UsamPattern className="absolute inset-0 opacity-[0.08]" />
        <div className="relative">
          <UsamLogo variant="white" className="h-12 w-auto" />
          <p
            className="mt-4 text-sm tracking-wide text-white/60"
            style={{ fontFamily: "var(--font-body)" }}
          >
            Account recovery
          </p>
        </div>
        <div className="relative max-w-md">
          <div className="text-xs uppercase tracking-[0.2em] text-usam-gold/80">
            {mode === "reset" ? "Set a new password" : "We've got you"}
          </div>
          <p
            className="mt-3 font-display text-2xl leading-snug"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {mode === "reset"
              ? "Choose a strong password you'll actually remember."
              : "Enter the email you registered with — we'll send a secure reset link."}
          </p>
        </div>
        <div className="relative text-xs text-white/40">© USAM</div>
      </aside>

      <section className="flex items-center justify-center bg-white px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <UsamLogo className="h-10 w-auto" />
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-sm font-medium text-usam-text-secondary hover:text-usam-primary"
          >
            <ArrowLeft className="h-4 w-4" /> Back to log in
          </Link>

          {mode === "request" ? <RequestForm /> : <ResetForm />}
        </div>
      </section>
    </main>
  );
}

function RequestForm() {
  const addToast = useUIStore((s) => s.addToast);
  const { formRef, scrollToFirstError } = useFormErrorScroll();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittedOnce = useRef(false);

  useEffect(() => {
    if (!submittedOnce.current && !touched) return;
    const result = emailSchema.safeParse({ email });
    setError(result.success ? null : result.error.flatten().fieldErrors.email?.[0] ?? null);
  }, [email, touched]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    submittedOnce.current = true;
    const result = emailSchema.safeParse({ email });
    if (!result.success) {
      setError(result.error.flatten().fieldErrors.email?.[0] ?? null);
      setShakeKey((k) => k + 1);
      requestAnimationFrame(() => scrollToFirstError());
      addToast({ title: "Please enter a valid email", variant: "error" });
      return;
    }
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 500));
    setSubmitting(false);
    setSent(true);
    addToast({
      title: "Check your inbox",
      body: "If this email is registered, you'll receive a reset link.",
      variant: "success",
    });
  };

  if (sent) {
    return (
      <div className="mt-8 rounded-2xl border border-usam-success/30 bg-usam-success/[0.06] p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 text-usam-success" aria-hidden />
          <div>
            <h2
              className="font-display text-lg font-semibold text-usam-text-primary"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Reset link sent
            </h2>
            <p className="mt-1 text-sm text-usam-text-secondary">
              If <span className="font-medium text-usam-text-primary">{email}</span> is registered,
              you'll receive an email with a link to set a new password. The link expires in 30
              minutes.
            </p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="mt-4 text-sm font-semibold text-usam-primary hover:underline"
            >
              Send to a different email
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <h1
        className="mt-6 font-display text-3xl font-semibold text-usam-text-primary"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Reset your password
      </h1>
      <p className="mt-2 text-sm text-usam-text-secondary">
        Enter the email associated with your USAM account.
      </p>

      <form
        ref={formRef}
        onSubmit={onSubmit}
        noValidate
        key={shakeKey}
        className="mt-8 space-y-4"
      >
        <ValidatedField
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@university.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setTouched(true)}
          error={error ?? undefined}
          valid={!error && email.length > 0 && (touched || submittedOnce.current)}
        />
        <UsamButton type="submit" variant="primary" fullWidth loading={submitting} leftIcon={Mail}>
          Send reset link
        </UsamButton>
      </form>
    </>
  );
}

function ResetForm() {
  const addToast = useUIStore((s) => s.addToast);
  const { formRef, scrollToFirstError } = useFormErrorScroll();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string | null; confirm?: string | null }>({});
  const [touched, setTouched] = useState({ password: false, confirm: false });
  const [shakeKey, setShakeKey] = useState(0);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittedOnce = useRef(false);

  useEffect(() => {
    if (!submittedOnce.current && !touched.password && !touched.confirm) return;
    const result = resetSchema.safeParse({ password, confirm });
    if (result.success) {
      setErrors({});
      return;
    }
    const fe = result.error.flatten().fieldErrors;
    setErrors({
      password:
        touched.password || submittedOnce.current ? fe.password?.[0] ?? null : null,
      confirm:
        touched.confirm || submittedOnce.current ? fe.confirm?.[0] ?? null : null,
    });
  }, [password, confirm, touched]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    submittedOnce.current = true;
    const result = resetSchema.safeParse({ password, confirm });
    if (!result.success) {
      const fe = result.error.flatten().fieldErrors;
      setErrors({
        password: fe.password?.[0] ?? null,
        confirm: fe.confirm?.[0] ?? null,
      });
      setShakeKey((k) => k + 1);
      requestAnimationFrame(() => scrollToFirstError());
      addToast({ title: "Please fix the highlighted fields", variant: "error" });
      return;
    }
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 600));
    setSubmitting(false);
    setDone(true);
    addToast({ title: "Password updated", variant: "success" });
  };

  const passwordValid =
    !errors.password && password.length >= 8 && (touched.password || submittedOnce.current);
  const confirmValid =
    !errors.confirm &&
    confirm.length > 0 &&
    confirm === password &&
    (touched.confirm || submittedOnce.current);

  if (done) {
    return (
      <div className="mt-8 rounded-2xl border border-usam-success/30 bg-usam-success/[0.06] p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 text-usam-success" aria-hidden />
          <div>
            <h2
              className="font-display text-lg font-semibold text-usam-text-primary"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Password updated
            </h2>
            <p className="mt-1 text-sm text-usam-text-secondary">
              You can now log in with your new password.
            </p>
            <Link
              to="/login"
              className="mt-4 inline-block text-sm font-semibold text-usam-primary hover:underline"
            >
              Go to login →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <h1
        className="mt-6 font-display text-3xl font-semibold text-usam-text-primary"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Set a new password
      </h1>
      <p className="mt-2 text-sm text-usam-text-secondary">
        Choose a password with at least 8 characters.
      </p>

      <form
        ref={formRef}
        onSubmit={onSubmit}
        noValidate
        key={shakeKey}
        className="mt-8 space-y-4"
      >
        <ValidatedField
          label="New password"
          type="password"
          name="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, password: true }))}
          error={errors.password ?? undefined}
          valid={passwordValid}
          hint="At least 8 characters."
        />
        <ValidatedField
          label="Confirm new password"
          type="password"
          name="confirm"
          autoComplete="new-password"
          placeholder="••••••••"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, confirm: true }))}
          error={errors.confirm ?? undefined}
          valid={confirmValid}
        />
        <UsamButton
          type="submit"
          variant="primary"
          fullWidth
          loading={submitting}
          leftIcon={KeyRound}
        >
          Update password
        </UsamButton>
      </form>
    </>
  );
}
