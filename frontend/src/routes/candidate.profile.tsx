import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Upload, X } from "lucide-react";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useProfileScore } from "@/hooks/useProfileScore";
import { useUIStore } from "@/stores/useUIStore";
import { MatchScoreRing } from "@/components/usam/MatchScoreRing";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { Chip } from "@/components/usam/Chip";
import { UsamAvatar } from "@/components/usam/UsamAvatar";

export const Route = createFileRoute("/candidate/profile")({
  head: () => ({ meta: [{ title: "My Profile — USAM" }] }),
  component: ProfilePage,
});

const SECTIONS = ["basic", "skills", "goals", "preferences", "cv", "links", "privacy"] as const;
type Section = (typeof SECTIONS)[number];

function ProfilePage() {
  const profile = useCandidateStore((s) => s.profile);
  const update = useCandidateStore((s) => s.updateProfile);
  const addToast = useUIStore((s) => s.addToast);
  const { score, breakdown } = useProfileScore();
  const [open, setOpen] = useState<Section>("basic");

  const [skillInput, setSkillInput] = useState("");

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 lg:grid-cols-[1fr_1.2fr]">
      {/* Preview */}
      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-2xl border border-usam-border bg-white p-6 shadow-usam-sm">
          <div className="flex items-center gap-4">
            <UsamAvatar name={profile.name} size="lg" />
            <div>
              <h2 className="font-display text-lg font-semibold">{profile.name}</h2>
              <p className="text-xs text-usam-text-muted">
                {profile.major} · {profile.university}
              </p>
            </div>
          </div>
          {profile.bio && <p className="mt-4 text-sm text-usam-text-muted">{profile.bio}</p>}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {profile.skills.slice(0, 8).map((s) => <Chip key={s} label={s} />)}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {profile.careerGoals.map((g) => (
              <UsamBadge key={g} variant="accent">{g}</UsamBadge>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-usam-border bg-white p-5 shadow-usam-sm">
          <div className="flex items-center gap-4">
            <MatchScoreRing score={score} size="md" />
            <div>
              <div className="font-display text-base font-semibold">Profile strength</div>
              <div className="text-xs text-usam-text-muted">{score}% complete</div>
            </div>
          </div>
          <ul className="mt-3 space-y-1 text-xs">
            {breakdown.map((b) => (
              <li key={b.dimension} className="flex items-center justify-between">
                <span className="text-usam-text-muted">{b.label}</span>
                <span className={b.status === "complete" ? "text-usam-success" : "text-usam-text-muted"}>
                  {b.earned}/{b.max}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Edit panel */}
      <section className="space-y-3">
        <h1 className="font-display text-3xl font-semibold">Edit profile</h1>
        <p className="text-sm text-usam-text-muted">
          What you save here is what employers see.
        </p>

        <Accordion title="Basic info" open={open === "basic"} onClick={() => setOpen("basic")}>
          <Field label="Full name">
            <input
              defaultValue={profile.name}
              onBlur={(e) => update({ name: e.target.value })}
              className="usam-input"
            />
          </Field>
          <Field label="Headline / Major">
            <input
              defaultValue={profile.major}
              onBlur={(e) => update({ major: e.target.value })}
              className="usam-input"
            />
          </Field>
          <Field label="Bio (2-3 sentences)">
            <textarea
              defaultValue={profile.bio ?? ""}
              onBlur={(e) => update({ bio: e.target.value })}
              rows={3}
              className="usam-input"
            />
          </Field>
        </Accordion>

        <Accordion title="Skills" open={open === "skills"} onClick={() => setOpen("skills")}>
          <div className="flex flex-wrap gap-1.5">
            {profile.skills.map((s) => (
              <button
                key={s}
                onClick={() => update({ skills: profile.skills.filter((x) => x !== s) })}
                className="inline-flex items-center gap-1 rounded-full bg-usam-light px-3 py-1 text-xs font-medium"
              >
                {s} <X size={12} />
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              placeholder="Add a skill"
              className="usam-input flex-1"
            />
            <UsamButton
              size="sm"
              onClick={() => {
                if (skillInput && !profile.skills.includes(skillInput)) {
                  update({ skills: [...profile.skills, skillInput] });
                  setSkillInput("");
                }
              }}
            >
              Add
            </UsamButton>
          </div>
        </Accordion>

        <Accordion title="Career goals" open={open === "goals"} onClick={() => setOpen("goals")}>
          <div className="flex flex-wrap gap-2">
            {["Software Engineer", "Data Scientist", "Product Designer", "PM", "Marketing", "Analyst"].map((g) => {
              const on = profile.careerGoals.includes(g);
              return (
                <button
                  key={g}
                  onClick={() =>
                    update({
                      careerGoals: on
                        ? profile.careerGoals.filter((x) => x !== g)
                        : [...profile.careerGoals, g],
                    })
                  }
                  className={`rounded-full border px-3 py-1 text-sm ${
                    on ? "border-usam-primary bg-usam-primary text-white" : "border-usam-border"
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>
        </Accordion>

        <Accordion title="Preferences" open={open === "preferences"} onClick={() => setOpen("preferences")}>
          <p className="text-xs text-usam-text-muted">Job type, location, industry preferences.</p>
          <Field label="Locations (comma-separated)">
            <input
              defaultValue={profile.preferences.locations.join(", ")}
              onBlur={(e) =>
                update({
                  preferences: {
                    ...profile.preferences,
                    locations: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                  },
                })
              }
              className="usam-input"
            />
          </Field>
        </Accordion>

        <Accordion title="CV / Resume" open={open === "cv"} onClick={() => setOpen("cv")}>
          {profile.cvFileName ? (
            <div className="flex items-center justify-between rounded-xl border border-usam-border p-3 text-sm">
              <span>{profile.cvFileName}</span>
              <UsamButton size="sm" variant="ghost" onClick={() => update({ cvFileName: undefined })}>
                Remove
              </UsamButton>
            </div>
          ) : (
            <button
              onClick={() => {
                update({ cvFileName: "my-cv.pdf" });
                addToast({ title: "CV uploaded", variant: "success" });
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-usam-border p-6 text-sm text-usam-text-muted hover:border-usam-primary hover:text-usam-primary"
            >
              <Upload size={16} /> Upload your CV
            </button>
          )}
        </Accordion>

        <Accordion title="Links" open={open === "links"} onClick={() => setOpen("links")}>
          <Field label="LinkedIn URL">
            <input
              defaultValue={profile.linkedinUrl ?? ""}
              onBlur={(e) => update({ linkedinUrl: e.target.value })}
              className="usam-input"
              placeholder="https://linkedin.com/in/..."
            />
          </Field>
        </Accordion>

        <Accordion title="Privacy" open={open === "privacy"} onClick={() => setOpen("privacy")}>
          {[
            { key: "publicProfile" as const, label: "Public profile page" },
            { key: "allowEmployerView" as const, label: "Allow employer view" },
            { key: "allowAIUsage" as const, label: "Allow AI to use my data for matching" },
          ].map((opt) => (
            <label key={opt.key} className="flex items-center justify-between py-2 text-sm">
              <span>{opt.label}</span>
              <input
                type="checkbox"
                checked={profile.privacy[opt.key]}
                onChange={(e) =>
                  update({ privacy: { ...profile.privacy, [opt.key]: e.target.checked } })
                }
              />
            </label>
          ))}
        </Accordion>
      </section>
    </div>
  );
}

function Accordion({
  title,
  open,
  onClick,
  children,
}: {
  title: string;
  open: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-usam-border bg-white shadow-usam-sm">
      <button
        onClick={onClick}
        className="flex w-full items-center justify-between px-5 py-4 text-left font-display text-base font-semibold"
      >
        {title}
        <span className="text-xs text-usam-text-muted">{open ? "Close" : "Edit"}</span>
      </button>
      {open && <div className="space-y-3 border-t border-usam-border p-5">{children}</div>}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="text-xs font-semibold uppercase tracking-wider text-usam-text-muted">
        {label}
      </span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
