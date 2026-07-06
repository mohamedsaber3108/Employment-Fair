import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { useAuthStore } from "@/stores/useAuthStore";
import type { UserRole } from "@/types";

const searchSchema = z.object({
  role: z.enum(["candidate", "employer", "organizer"]).optional(),
});

export const Route = createFileRoute("/auth")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Sign in — USAM" },
      { name: "description", content: "Sign in to USAM as a student, employer, or organizer." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const isLoading = useAuthStore((s) => s.isLoading);
  const [role, setRole] = useState<UserRole>(search.role ?? "candidate");
  const [email, setEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(email || `demo@${role}.usam`, role);
    const dest =
      role === "candidate" ? "/candidate" : role === "employer" ? "/employer" : "/admin/overview";
    navigate({ to: dest });
  };

  return (
    <main className="relative min-h-screen bg-usam-bg-darkest text-white">
      <div className="usam-pattern-dark absolute inset-0 opacity-50" aria-hidden />
      <div className="relative mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 py-16">
        <div className="w-full rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-xl">
          <div
            className="text-center font-display text-2xl font-semibold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Welcome to USAM
          </div>
          <p className="mt-1 text-center text-sm text-usam-accent-soft">
            Pick your role to continue (demo mode).
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2">
            {(["candidate", "employer", "organizer"] as UserRole[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`rounded-xl border px-3 py-3 text-xs font-semibold capitalize transition ${
                  role === r
                    ? "border-white bg-white text-usam-bg-darkest"
                    : "border-white/15 bg-white/5 text-white hover:bg-white/10"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-xs uppercase tracking-wider text-usam-accent-soft">Email</span>
              <input
                type="email"
                placeholder={`you@${role}.com`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-white/40 focus:outline-none"
              />
            </label>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-usam-bg-darkest transition hover:bg-usam-accent-soft disabled:opacity-60"
            >
              {isLoading ? "Signing in..." : `Continue as ${role}`}
            </button>
          </form>

          <p className="mt-4 text-center text-[11px] text-white/40">
            Demo only — no backend yet. Your selection becomes the active user across the app.
          </p>
        </div>
      </div>
    </main>
  );
}
