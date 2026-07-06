import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ValidatedField } from "@/components/common/ValidatedField";
import { useFormErrorScroll } from "@/hooks/useFormErrorScroll";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
});

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be under 100 characters"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email")
    .max(255, "Email is too long"),
  organisation: z
    .string()
    .trim()
    .max(120, "Organisation name is too long")
    .optional()
    .or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a bit more — at least 10 characters")
    .max(1000, "Message must be under 1000 characters"),
});

type ContactValues = z.infer<typeof contactSchema>;
type FieldErrors = Partial<Record<keyof ContactValues, string>>;

function ContactPage() {
  const [values, setValues] = useState<ContactValues>({
    name: "",
    email: "",
    organisation: "",
    message: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  // Tracks which fields the user has interacted with — used for the green
  // success state (only show valid styling after the user has touched a field).
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  // Bumped after every failed submit to remount fields and replay the shake.
  const [shakeKey, setShakeKey] = useState(0);
  const { formRef, scrollToFirstError } = useFormErrorScroll<HTMLFormElement>();

  const set = <K extends keyof ContactValues>(k: K, v: ContactValues[K]) => {
    setValues((prev) => ({ ...prev, [k]: v }));
    if (errors[k]) {
      // Live-clear the error as the user fixes the field.
      const result = contactSchema.shape[k].safeParse(v);
      if (result.success) setErrors((e) => ({ ...e, [k]: undefined }));
    }
  };

  const markTouched = (k: keyof ContactValues) =>
    setTouched((t) => ({ ...t, [k]: true }));

  const isValid = (k: keyof ContactValues) =>
    touched[k] &&
    !errors[k] &&
    contactSchema.shape[k].safeParse(values[k]).success &&
    String(values[k] ?? "").length > 0;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = contactSchema.safeParse(values);
    if (!result.success) {
      const next: FieldErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof ContactValues;
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      setShakeKey((n) => n + 1);
      // Defer until React has re-rendered with the new error attributes.
      requestAnimationFrame(scrollToFirstError);
      toast.error("Please fix the highlighted fields");
      return;
    }
    setSubmitting(true);
    try {
      await new Promise((r) => setTimeout(r, 600));
      toast.success("Message sent — we'll be in touch within 2 business days");
      setValues({ name: "", email: "", organisation: "", message: "" });
      setTouched({});
      setErrors({});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageWrapper
      title="Contact USAM"
      description="Questions about the fair, partnerships, or sponsorship? Send us a note."
    >
      <form
        ref={formRef}
        onSubmit={onSubmit}
        noValidate
        className="mx-auto flex w-full max-w-xl flex-col gap-5"
      >
        <ValidatedField
          key={`name-${shakeKey}`}
          label="Full name"
          name="name"
          autoComplete="name"
          value={values.name}
          onChange={(e) => set("name", e.target.value)}
          onBlur={() => markTouched("name")}
          error={errors.name}
          valid={isValid("name")}
          required
        />
        <ValidatedField
          key={`email-${shakeKey}`}
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          value={values.email}
          onChange={(e) => set("email", e.target.value)}
          onBlur={() => markTouched("email")}
          error={errors.email}
          valid={isValid("email")}
          required
        />
        <ValidatedField
          key={`org-${shakeKey}`}
          label="Organisation"
          name="organisation"
          autoComplete="organization"
          value={values.organisation ?? ""}
          onChange={(e) => set("organisation", e.target.value)}
          onBlur={() => markTouched("organisation")}
          error={errors.organisation}
          valid={isValid("organisation")}
          hint="Optional"
        />
        <ValidatedField
          key={`msg-${shakeKey}`}
          label="Message"
          name="message"
          multiline
          rows={5}
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          onBlur={() => markTouched("message")}
          error={errors.message}
          valid={isValid("message")}
          hint={`${values.message.length}/1000`}
        />

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-md bg-usam-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--usam-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {submitting ? "Sending…" : "Send message"}
        </button>
      </form>
    </PageWrapper>
  );
}
