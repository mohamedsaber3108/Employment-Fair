import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { Eye, MessageSquare, Send } from "lucide-react";
import { MOCK_SESSIONS } from "@/data/sessions";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamAvatar } from "@/components/usam/UsamAvatar";

export const Route = createFileRoute("/fair/$eventId/stage")({
  head: () => ({ meta: [{ title: "Main Stage — USAM" }] }),
  component: MainStage,
});

const CHAT = [
  { name: "Sara K.", text: "How do you balance product and engineering speed?" },
  { name: "Omar A.", text: "Will the recording be available later?" },
  { name: "Layla M.", text: "Loving this 🙌" },
  { name: "Karim B.", text: "What's the team structure look like?" },
];

function MainStage() {
  const { eventId } = useParams({ from: "/fair/$eventId/stage" });
  const live = MOCK_SESSIONS[0];
  const next = MOCK_SESSIONS[1];
  const [msg, setMsg] = useState("");
  const [chat, setChat] = useState(CHAT);

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-6">
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <section>
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-gradient-to-br from-usam-primary via-usam-primary-glow to-usam-primary/80">
            <div className="absolute inset-0 flex items-center justify-center text-white/40">
              <p className="font-display text-2xl">Live keynote stream</p>
            </div>
            <div className="absolute left-4 top-4 flex items-center gap-2">
              <UsamBadge variant="live">LIVE</UsamBadge>
              <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-2 py-1 text-xs text-white">
                <Eye size={12} /> 1,248 watching
              </span>
            </div>
          </div>
          <div className="mt-4">
            <h1 className="font-display text-2xl font-semibold">{live.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {live.speaker.name} · {live.speaker.title}
            </p>
            <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-usam-accent-soft px-3 py-1 text-xs text-usam-primary">
              Q&A opens in 12 minutes
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-border bg-card p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Coming up next</p>
            <p className="mt-2 font-display text-base font-semibold">{next.title}</p>
            <p className="text-xs text-muted-foreground">
              {next.speaker.name} · starts at {new Date(next.startAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </p>
            <Link
              to="/fair/$eventId/sessions"
              params={{ eventId }}
              className="mt-3 inline-flex text-sm font-semibold text-usam-primary hover:underline"
            >
              See full schedule →
            </Link>
          </div>
        </section>

        <aside className="rounded-2xl border border-border bg-card">
          <header className="flex items-center gap-2 border-b border-border px-4 py-3">
            <MessageSquare size={16} className="text-usam-primary" />
            <h2 className="text-sm font-semibold">Audience chat</h2>
          </header>
          <div className="h-[420px] overflow-y-auto p-4">
            <ul className="space-y-3">
              {chat.map((m, i) => (
                <li key={i} className="flex gap-2">
                  <UsamAvatar name={m.name} size="xs" />
                  <div>
                    <p className="text-xs font-medium">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{m.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <form
            className="border-t border-border p-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!msg.trim()) return;
              setChat((c) => [...c, { name: "You", text: msg.trim() }]);
              setMsg("");
            }}
          >
            <div className="flex gap-2">
              <input
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                placeholder="Ask a question..."
                className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
              <UsamButton type="submit" leftIcon={Send} variant="primary" size="sm">Ask</UsamButton>
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
}
