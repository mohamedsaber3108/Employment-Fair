import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Image as ImageIcon,
  Video,
  Briefcase,
  Users,
  FileText,
  Calendar,
  MessageCircle,
  Sparkles,
  Save,
  ExternalLink,
  Building2,
  Radio,
} from "lucide-react";
import { useEmployerStore, ALL_JOBS } from "@/stores/useEmployerStore";
import { useEventStore } from "@/stores/useEventStore";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { UsamInput } from "@/components/usam/UsamInput";
import { Chip } from "@/components/usam/Chip";
import { useUIStore } from "@/stores/useUIStore";

export const Route = createFileRoute("/employer/booth")({
  head: () => ({ meta: [{ title: "Booth Setup — USAM" }] }),
  component: BoothEdit,
});

const SECTIONS = [
  { id: "branding", label: "Branding", icon: ImageIcon },
  { id: "about", label: "About your company", icon: Building2 },
  { id: "media", label: "Media", icon: Video },
  { id: "positions", label: "Positions at this fair", icon: Briefcase },
  { id: "team", label: "Our team at the fair", icon: Users },
  { id: "resources", label: "Resources", icon: FileText },
  { id: "availability", label: "Meeting availability", icon: Calendar },
  { id: "chat", label: "Chat settings", icon: MessageCircle },
  { id: "culture", label: "Company culture", icon: Sparkles },
];

function BoothEdit() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { booth, companies, activeCompanyId, updateBoothDescription } = useEmployerStore();
  const event = useEventStore((s) => s.currentEvent());
  const company = companies.find((c) => c.id === activeCompanyId)!;
  const addToast = useUIStore((s) => s.addToast);
  const myJobs = ALL_JOBS.filter((j) => j.companyId === activeCompanyId);
  const [open, setOpen] = useState<string>("branding");
  const [desc, setDesc] = useState(booth?.description ?? company.description);

  // booth live is a sibling page; this route is the editor
  if (path.endsWith("/live")) return null;

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">Booth setup</h1>
          <p className="text-sm text-muted-foreground">
            Configure how candidates experience your booth at {event.title}.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/employer/booth/live">
            <UsamButton variant="ghost" leftIcon={Radio}>Booth live view</UsamButton>
          </Link>
          <UsamButton
            variant="primary"
            leftIcon={Save}
            onClick={() => {
              updateBoothDescription(desc);
              addToast({ variant: "success", title: "Booth changes saved" });
            }}
          >
            Save changes
          </UsamButton>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_440px]">
        {/* Editor */}
        <div className="space-y-2">
          {SECTIONS.map(({ id, label, icon: Icon }) => {
            const isOpen = open === id;
            return (
              <section key={id} className="overflow-hidden rounded-card border border-border bg-card">
                <button
                  type="button"
                  className="flex w-full items-center justify-between px-5 py-3 text-left hover:bg-muted/40"
                  onClick={() => setOpen(isOpen ? "" : id)}
                >
                  <span className="flex items-center gap-2 font-medium">
                    <Icon size={16} className="text-usam-primary" />
                    {label}
                  </span>
                  {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>
                {isOpen && (
                  <div className="border-t border-border p-5 text-sm">
                    {id === "branding" && (
                      <div className="space-y-4">
                        <div>
                          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Logo</label>
                          <div className="mt-2 flex items-center gap-4">
                            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-usam-accent-soft text-3xl">
                              {company.logoUrl || "🏢"}
                            </div>
                            <UsamButton variant="secondary" size="sm">Upload logo (200x200)</UsamButton>
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Cover image</label>
                          <div className="mt-2 flex aspect-[16/9] max-w-md items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 text-muted-foreground">
                            Drop a 16:9 cover image here
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Booth accent color</label>
                          <div className="mt-2 flex gap-2">
                            {["#0a2d2b", "#c5a059", "#1f6b66", "#0d3d3a", "#8d6d3f"].map((c) => (
                              <button key={c} type="button" className="h-8 w-8 rounded-full ring-2 ring-transparent hover:ring-foreground/30" style={{ background: c }} />
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                    {id === "about" && (
                      <div className="space-y-3">
                        <textarea
                          value={desc}
                          onChange={(e) => setDesc(e.target.value)}
                          rows={5}
                          className="w-full rounded-lg border border-border bg-background p-3 text-sm"
                          placeholder="What candidates read when they enter your booth..."
                        />
                        <label className="flex items-center gap-2 text-xs text-muted-foreground">
                          <input type="checkbox" /> Provide Arabic translation
                        </label>
                      </div>
                    )}
                    {id === "media" && (
                      <div className="space-y-3">
                        <UsamInput placeholder="https://youtube.com/watch?v=..." />
                        <p className="text-xs text-muted-foreground">
                          Plays automatically when candidates enter your booth.
                        </p>
                        <div className="flex aspect-video max-w-sm items-center justify-center rounded-lg bg-muted/40 text-muted-foreground">
                          <Video size={24} />
                        </div>
                      </div>
                    )}
                    {id === "positions" && (
                      <div className="space-y-2">
                        {myJobs.map((j) => (
                          <div key={j.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                            <div>
                              <p className="text-sm font-medium">{j.title}</p>
                              <p className="text-xs text-muted-foreground">{j.type} · {j.experienceLevel}</p>
                            </div>
                            <label className="flex cursor-pointer items-center gap-2 text-xs">
                              <input type="checkbox" defaultChecked /> Show in booth
                            </label>
                          </div>
                        ))}
                        <Link to="/employer/talent/positions">
                          <UsamButton variant="secondary" size="sm">+ Add position</UsamButton>
                        </Link>
                      </div>
                    )}
                    {id === "team" && (
                      <div className="space-y-2">
                        <p className="text-xs text-muted-foreground">Add recruiters attending and their specialization.</p>
                        <UsamButton variant="secondary" size="sm">+ Add recruiter</UsamButton>
                      </div>
                    )}
                    {id === "resources" && (
                      <div className="space-y-2">
                        <p className="text-xs text-muted-foreground">Upload up to 3 brochures (PDF).</p>
                        <div className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                          Drop PDFs here or click to upload
                        </div>
                      </div>
                    )}
                    {id === "availability" && (
                      <AvailabilityGrid />
                    )}
                    {id === "chat" && (
                      <div className="space-y-3">
                        <label className="flex items-center gap-2 text-sm">
                          <input type="checkbox" defaultChecked /> Enable chat during fair
                        </label>
                        <textarea
                          rows={3}
                          placeholder="Welcome! How can we help?"
                          className="w-full rounded-lg border border-border bg-background p-3 text-sm"
                        />
                      </div>
                    )}
                    {id === "culture" && (
                      <div className="space-y-3">
                        <div>
                          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Values</p>
                          <div className="flex flex-wrap gap-2">
                            {company.culture.values.map((v) => <Chip key={v} label={v} selected />)}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Live preview */}
        <aside className="sticky top-20 h-fit space-y-3">
          <div className="overflow-hidden rounded-card border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2 text-xs text-muted-foreground">
              <span>Candidate-side preview</span>
              <UsamBadge variant="neutral">Live preview</UsamBadge>
            </div>
            <div className="space-y-3 p-5">
              <div className="aspect-[16/9] rounded-lg bg-gradient-to-br from-usam-primary/80 to-usam-primary-glow" />
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl shadow-usam-sm">
                  {company.logoUrl}
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold">{company.name}</h3>
                  <p className="text-xs text-muted-foreground">{company.industry} · {company.hq}</p>
                </div>
              </div>
              <p className="text-sm text-foreground/80">{desc}</p>
              <div className="flex flex-wrap gap-1">
                {myJobs.slice(0, 3).map((j) => (
                  <UsamBadge key={j.id} variant="outline">{j.title}</UsamBadge>
                ))}
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Goes live automatically when the fair starts on {new Date(event.startDate).toLocaleDateString()}.
          </p>
          <a href={`/fair/${event.id}/expo`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-usam-primary hover:underline">
            Preview as candidate <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </div>
  );
}

function AvailabilityGrid() {
  const event = useEventStore((s) => s.currentEvent());
  const days = Array.from({ length: 3 }).map((_, i) => {
    const d = new Date(event.startDate);
    d.setDate(d.getDate() + i);
    return d;
  });
  const slots = Array.from({ length: 16 }).map((_, i) => {
    const h = 9 + Math.floor(i / 2);
    const m = i % 2 === 0 ? "00" : "30";
    return `${String(h).padStart(2, "0")}:${m}`;
  });
  const [grid, setGrid] = useState<Record<string, boolean>>({});
  const count = Object.values(grid).filter(Boolean).length;

  return (
    <div>
      <p className="mb-3 text-xs text-muted-foreground">
        Click to toggle availability. <strong>{count}</strong> slots available.
      </p>
      <div className="overflow-x-auto">
        <table className="text-xs">
          <thead>
            <tr>
              <th />
              {days.map((d) => (
                <th key={d.toISOString()} className="px-3 py-1 text-left font-medium">
                  {d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slots.map((slot) => (
              <tr key={slot}>
                <td className="pr-3 text-muted-foreground">{slot}</td>
                {days.map((d) => {
                  const key = `${d.toDateString()}-${slot}`;
                  const on = !!grid[key];
                  return (
                    <td key={key} className="p-0.5">
                      <button
                        type="button"
                        onClick={() => setGrid((g) => ({ ...g, [key]: !on }))}
                        className={`h-6 w-16 rounded ${on ? "bg-usam-primary text-white" : "bg-muted text-muted-foreground"}`}
                      >
                        {on ? "Open" : ""}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
