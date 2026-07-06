import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { UsamLogo } from "@/assets/logo/usam-logo";

export const Route = createFileRoute("/admin/login")({
  head: () => ({ meta: [{ title: "Organizer Access — USAM" }] }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setTimeout(() => {
      // Demo: any non-empty pair signs in.
      if (!email || !password) {
        setError("Invalid credentials");
        setLoading(false);
        return;
      }
      navigate({ to: "/admin/overview" });
    }, 500);
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center px-6"
      style={{ background: "#061f1e" }}
    >
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur"
      >
        <div className="flex flex-col items-center">
          <UsamLogo variant="white" className="h-9 w-auto" />
          <p className="mt-3 text-sm tracking-wide text-white/60">
            Organizer Access
          </p>
        </div>

        <div className="mt-8 space-y-4">
          <label className="block">
            <span className="text-xs font-medium uppercase tracking-wider text-white/50">
              Email
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-md border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none transition focus:border-usam-gold"
              autoComplete="email"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium uppercase tracking-wider text-white/50">
              Password
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-md border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none transition focus:border-usam-gold"
              autoComplete="current-password"
            />
          </label>

          {error && (
            <p className="text-xs text-red-400">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-usam-gold px-4 py-2.5 text-sm font-semibold text-[#061f1e] transition hover:brightness-110 disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </div>
      </form>
    </div>
  );
}
