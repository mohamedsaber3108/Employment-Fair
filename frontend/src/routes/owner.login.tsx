import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuthStore } from "@/stores/useAuthStore";
import { useUIStore } from "@/stores/useUIStore";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamLogo } from "@/assets/logo/usam-logo";

export const Route = createFileRoute("/owner/login")({
  head: () => ({
    meta: [
      { title: "Platform Administration — USAM" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: OwnerLogin,
});

function OwnerLogin() {
  const navigate = useNavigate();
  const demoLogin = useAuthStore((s) => s.demoLogin);
  const addToast = useUIStore((s) => s.addToast);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      addToast({ title: "Credentials required", variant: "error" });
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    demoLogin("organizer"); // owner reuses organizer identity in mock
    navigate({ to: "/owner" });
  };

  return (
    <main
      className="flex min-h-screen items-center justify-center px-6"
      style={{ backgroundColor: "#061f1e" }}
    >
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/[0.03] p-8 backdrop-blur-sm">
        <div className="flex flex-col items-center text-center">
          <UsamLogo variant="white" className="h-10 w-auto" />
          <p className="mt-2 text-xs uppercase tracking-[0.25em] text-white/50">
            Platform Administration
          </p>
        </div>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <Field
            label="Email"
            type="email"
            value={email}
            onChange={(v) => setEmail(v)}
            autoComplete="email"
          />
          <Field
            label="Password"
            type="password"
            value={password}
            onChange={(v) => setPassword(v)}
            autoComplete="current-password"
          />
          <UsamButton type="submit" variant="primary" fullWidth loading={loading}>
            Sign in
          </UsamButton>
        </form>

        <p className="mt-6 text-center text-[11px] text-white/40">
          Access restricted to USAM platform administrators.
        </p>
      </div>
    </main>
  );
}

function Field({
  label,
  type,
  value,
  onChange,
  autoComplete,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="text-[11px] uppercase tracking-wider text-white/50">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none transition focus:border-white/30 focus:ring-2 focus:ring-white/10"
      />
    </label>
  );
}
