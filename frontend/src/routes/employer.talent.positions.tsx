import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Users } from "lucide-react";
import { useEmployerStore, ALL_JOBS } from "@/stores/useEmployerStore";
import { useEventStore } from "@/stores/useEventStore";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { UsamModal } from "@/components/usam/UsamModal";
import { UsamInput } from "@/components/usam/UsamInput";
import { Chip } from "@/components/usam/Chip";
import { useUIStore } from "@/stores/useUIStore";
import type { Job } from "@/types";

export const Route = createFileRoute("/employer/talent/positions")({
  head: () => ({ meta: [{ title: "Positions — USAM" }] }),
  component: Positions,
});

function Positions() {
  const activeCompanyId = useEmployerStore((s) => s.activeCompanyId);
  const event = useEventStore((s) => s.currentEvent());
  const seeded = useMemo(() => ALL_JOBS.filter((j) => j.companyId === activeCompanyId), [activeCompanyId]);
  const [jobs, setJobs] = useState<Array<Job & { status: "active" | "paused" | "closed" }>>(
    seeded.map((j) => ({ ...j, status: "active" as const })),
  );
  const [open, setOpen] = useState(false);
  const addToast = useUIStore((s) => s.addToast);

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 space-y-6">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold">Positions at the fair</h1>
          <p className="text-sm text-muted-foreground">
            These are roles you're actively hiring for at {event.title}.
          </p>
        </div>
        <UsamButton variant="primary" leftIcon={Plus} onClick={() => setOpen(true)}>
          Add position
        </UsamButton>
      </header>

      <div className="overflow-hidden rounded-card border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Title</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-left">Level</th>
              <th className="px-4 py-3 text-left">Applicants</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {jobs.map((j) => (
              <tr key={j.id}>
                <td className="px-4 py-3 font-medium">{j.title}</td>
                <td className="px-4 py-3 capitalize text-muted-foreground">{j.type}</td>
                <td className="px-4 py-3 capitalize text-muted-foreground">{j.experienceLevel}</td>
                <td className="px-4 py-3">
                  <a className="inline-flex items-center gap-1 text-usam-primary hover:underline" href="/employer/talent/candidates">
                    <Users size={12} /> {j.applicationsCount}
                  </a>
                </td>
                <td className="px-4 py-3">
                  <UsamBadge variant={j.status === "active" ? "success" : j.status === "paused" ? "warning" : "neutral"}>
                    {j.status}
                  </UsamBadge>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    className="text-xs text-muted-foreground hover:text-usam-primary"
                    onClick={() =>
                      setJobs((arr) =>
                        arr.map((x) =>
                          x.id === j.id ? { ...x, status: x.status === "active" ? "paused" : "active" } : x,
                        ),
                      )
                    }
                  >
                    {j.status === "active" ? "Pause" : "Activate"}
                  </button>
                  <button className="ml-3 text-muted-foreground hover:text-usam-primary"><Pencil size={14} /></button>
                  <button
                    className="ml-2 text-muted-foreground hover:text-usam-error"
                    onClick={() => setJobs((arr) => arr.filter((x) => x.id !== j.id))}
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <UsamModal open={open} onClose={() => setOpen(false)} title="Add position" size="md">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const newJob: Job & { status: "active" | "paused" | "closed" } = {
              id: `job_${Date.now()}`,
              companyId: activeCompanyId,
              title: String(fd.get("title")),
              type: fd.get("type") as Job["type"],
              workStyle: "hybrid",
              location: "Cairo, Egypt",
              experienceLevel: fd.get("level") as Job["experienceLevel"],
              description: String(fd.get("desc")),
              requiredSkills: String(fd.get("skills")).split(",").map((s) => s.trim()).filter(Boolean),
              niceToHaveSkills: [],
              postedAt: new Date().toISOString(),
              applicationsCount: 0,
              status: "active",
            };
            setJobs((arr) => [newJob, ...arr]);
            addToast({ title: "Position added", variant: "success" });
            setOpen(false);
          }}
        >
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Title</label>
            <UsamInput name="title" required placeholder="Software Engineer" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Type</label>
              <select name="type" className="mt-1 w-full rounded-lg border border-border bg-background p-2 text-sm">
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="internship">Internship</option>
                <option value="contract">Contract</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Level</label>
              <select name="level" className="mt-1 w-full rounded-lg border border-border bg-background p-2 text-sm">
                <option value="entry">Entry</option>
                <option value="mid">Mid</option>
                <option value="senior">Senior</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Required skills</label>
            <UsamInput name="skills" placeholder="React, TypeScript, Node.js" />
            <p className="mt-1 text-xs text-muted-foreground">Comma separated</p>
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Brief description</label>
            <textarea name="desc" rows={3} className="mt-1 w-full rounded-lg border border-border bg-background p-3 text-sm" />
          </div>
          <div className="flex justify-end gap-2">
            <UsamButton type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</UsamButton>
            <UsamButton type="submit" variant="primary">Add position</UsamButton>
          </div>
          {/* keep Chip used */}
          <Chip className="hidden" label="" />
        </form>
      </UsamModal>
    </div>
  );
}
