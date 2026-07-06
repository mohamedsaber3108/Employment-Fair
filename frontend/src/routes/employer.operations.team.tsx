import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { UserPlus, Mail } from "lucide-react";
import { useEmployerStore } from "@/stores/useEmployerStore";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamInput } from "@/components/usam/UsamInput";
import { useUIStore } from "@/stores/useUIStore";
import type { RecruiterRole } from "@/types";

export const Route = createFileRoute("/employer/operations/team")({
  head: () => ({ meta: [{ title: "Team — USAM" }] }),
  component: TeamPage,
});

const ROLE_INFO: Record<RecruiterRole, string> = {
  admin: "Full access including booth editor and team management",
  recruiter: "Candidate browse, meetings, shortlist, lead capture",
  viewer: "Read-only analytics and candidate lists",
};

function TeamPage() {
  const { recruiters, activeCompanyId } = useEmployerStore();
  const team = recruiters.filter((r) => r.companyId === activeCompanyId);
  const [pending, setPending] = useState<Array<{ email: string; role: RecruiterRole }>>([
    { email: "operations@team.com", role: "viewer" },
  ]);
  const addToast = useUIStore((s) => s.addToast);

  return (
    <div className="mx-auto max-w-5xl px-6 py-8 space-y-8">
      <header>
        <h1 className="font-display text-2xl font-semibold">Team management</h1>
        <p className="text-sm text-muted-foreground">Invite recruiters and set their access level.</p>
      </header>

      <section className="rounded-card border border-border bg-card">
        <header className="border-b border-border px-5 py-3">
          <h2 className="font-display text-sm font-semibold">Current team</h2>
        </header>
        <ul className="divide-y divide-border">
          {team.map((r) => (
            <li key={r.id} className="flex items-center gap-3 px-5 py-3">
              <UsamAvatar name={r.name} src={r.avatarUrl} showOnline onlineStatus={r.isOnline ? "online" : "offline"} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{r.name}</p>
                <p className="text-xs text-muted-foreground">{r.title}</p>
              </div>
              <UsamBadge variant={r.role === "admin" ? "primary" : r.role === "recruiter" ? "accent" : "neutral"}>
                {r.role}
              </UsamBadge>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-card border border-border bg-card p-5">
        <header className="mb-3 flex items-center gap-2">
          <UserPlus size={16} className="text-usam-primary" />
          <h2 className="font-display text-sm font-semibold">Invite team member</h2>
        </header>
        <form
          className="grid gap-3 md:grid-cols-[1fr_180px_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const email = String(fd.get("email"));
            const role = fd.get("role") as RecruiterRole;
            if (!email) return;
            setPending((p) => [...p, { email, role }]);
            addToast({ title: "Invite sent", body: email, variant: "success" });
            (e.currentTarget as HTMLFormElement).reset();
          }}
        >
          <UsamInput name="email" type="email" placeholder="email@company.com" required />
          <select name="role" defaultValue="recruiter" className="rounded-lg border border-border bg-background p-2 text-sm">
            <option value="admin">Admin</option>
            <option value="recruiter">Recruiter</option>
            <option value="viewer">Viewer</option>
          </select>
          <UsamButton type="submit">Send invite</UsamButton>
        </form>
        <div className="mt-4 grid gap-2 text-xs text-muted-foreground sm:grid-cols-3">
          {(Object.keys(ROLE_INFO) as RecruiterRole[]).map((r) => (
            <div key={r} className="rounded-lg border border-border p-2">
              <p className="text-foreground capitalize">{r}</p>
              <p>{ROLE_INFO[r]}</p>
            </div>
          ))}
        </div>
      </section>

      {pending.length > 0 && (
        <section className="rounded-card border border-border bg-card">
          <header className="border-b border-border px-5 py-3">
            <h2 className="font-display text-sm font-semibold">Pending invites</h2>
          </header>
          <ul className="divide-y divide-border">
            {pending.map((p, i) => (
              <li key={i} className="flex items-center justify-between px-5 py-3">
                <div className="flex items-center gap-2">
                  <Mail size={14} className="text-muted-foreground" />
                  <p className="text-sm">{p.email}</p>
                  <UsamBadge variant="neutral">{p.role}</UsamBadge>
                </div>
                <div className="flex gap-2 text-xs">
                  <button onClick={() => addToast({ title: "Invite resent", variant: "info" })} className="text-usam-primary hover:underline">Resend</button>
                  <button onClick={() => setPending((arr) => arr.filter((_, j) => j !== i))} className="text-usam-error hover:underline">Cancel</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
