import { createFileRoute } from "@tanstack/react-router";
import { useNotificationStore } from "@/stores/useNotificationStore";
import { Switch } from "@/components/ui/switch";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import type { NotificationType } from "@/types";

export const Route = createFileRoute("/candidate/settings/notifications")({
  component: NotificationSettings,
});

const CATEGORY_GROUPS: { label: string; types: NotificationType[] }[] = [
  { label: "Meeting reminders", types: ["meeting-reminder", "meeting-result"] },
  { label: "New matches", types: ["gamification"] },
  { label: "Session alerts", types: ["fair-reminder"] },
  { label: "Interview invites", types: ["interview", "offer", "shortlist"] },
  { label: "Connections", types: ["saved", "cv-received"] },
  { label: "Announcements", types: ["announcement"] },
];

function NotificationSettings() {
  const prefs = useNotificationStore((s) => s.preferences);
  const setPreference = useNotificationStore((s) => s.setPreference);
  const setFrequency = useNotificationStore((s) => s.setFrequency);

  const groupOn = (types: NotificationType[]) =>
    types.every((t) => prefs.categories[t]);

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
        <p className="text-sm text-muted-foreground">
          Choose which alerts USAM should send you and how often.
        </p>
      </header>

      <section className="space-y-3 rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold text-foreground">Categories</h2>
        {CATEGORY_GROUPS.map((g) => (
          <div
            key={g.label}
            className="flex items-center justify-between border-b border-border/60 py-2 last:border-0"
          >
            <span className="text-sm text-foreground">{g.label}</span>
            <Switch
              checked={groupOn(g.types)}
              onCheckedChange={(on) =>
                g.types.forEach((t) => setPreference(t, on))
              }
            />
          </div>
        ))}
      </section>

      <section className="mt-6 rounded-xl border border-border bg-card p-5">
        <h2 className="mb-3 text-sm font-semibold text-foreground">Frequency</h2>
        <RadioGroup
          value={prefs.frequency}
          onValueChange={(v) => setFrequency(v as typeof prefs.frequency)}
          className="space-y-2"
        >
          {[
            { v: "instant", label: "Instant", hint: "As things happen" },
            { v: "daily", label: "Daily digest", hint: "9 AM summary" },
            { v: "weekly", label: "Weekly summary", hint: "Mondays" },
          ].map((opt) => (
            <Label
              key={opt.v}
              htmlFor={`freq-${opt.v}`}
              className="flex cursor-pointer items-center justify-between rounded-md border border-border p-3 has-[:checked]:border-usam-primary has-[:checked]:bg-usam-primary/5"
            >
              <div>
                <p className="text-sm font-medium text-foreground">{opt.label}</p>
                <p className="text-xs text-muted-foreground">{opt.hint}</p>
              </div>
              <RadioGroupItem id={`freq-${opt.v}`} value={opt.v} />
            </Label>
          ))}
        </RadioGroup>
        <p className="mt-3 text-[11px] text-muted-foreground">
          All notifications fire instantly in this demo — preferences are saved
          for when delivery channels go live.
        </p>
      </section>
    </div>
  );
}
