import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Send, Paperclip } from "lucide-react";
import { useEmployerStore } from "@/stores/useEmployerStore";
import { useEventStore } from "@/stores/useEventStore";
import { MOCK_CANDIDATES } from "@/data/candidates";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamButton } from "@/components/usam/UsamButton";
import { fmtRelative } from "@/utils/formatters";

export const Route = createFileRoute("/employer/operations/messages")({
  head: () => ({ meta: [{ title: "Messages — USAM" }] }),
  component: MessagesPage,
});

function MessagesPage() {
  const { connections, sendMessage, messages } = useEmployerStore();
  const isEnded = useEventStore((s) => s.isEnded());
  const allowed = connections.filter((c) => c.messagingEnabled);
  const [activeId, setActiveId] = useState<string | null>(allowed[0]?.id ?? null);
  const [text, setText] = useState("");
  const [attachJob, setAttachJob] = useState(false);

  const active = allowed.find((c) => c.id === activeId);
  const activeCandidate = active ? MOCK_CANDIDATES.find((x) => x.id === active.candidateId) : null;
  const thread = messages.filter((m) => m.connectionId === activeId);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      {isEnded && (
        <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs text-amber-900">
          Messaging closes 30 days after the fair ends.
        </div>
      )}
      <div className="grid h-[640px] gap-0 overflow-hidden rounded-card border border-border bg-card md:grid-cols-[280px_1fr]">
        {/* Threads */}
        <aside className="overflow-y-auto border-r border-border">
          <header className="border-b border-border px-4 py-3">
            <h2 className="font-display text-sm font-semibold">Conversations</h2>
            <p className="text-xs text-muted-foreground">{allowed.length} active</p>
          </header>
          {allowed.length === 0 ? (
            <p className="p-6 text-center text-xs text-muted-foreground">
              No conversations yet. Messaging unlocks after a meeting or accepted connection.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {allowed.map((c) => {
                const cand = MOCK_CANDIDATES.find((x) => x.id === c.candidateId);
                return (
                  <li key={c.id}>
                    <button
                      onClick={() => setActiveId(c.id)}
                      className={`flex w-full items-center gap-2 p-3 text-left ${
                        activeId === c.id ? "bg-usam-accent-soft" : "hover:bg-muted/30"
                      }`}
                    >
                      <UsamAvatar name={cand?.name ?? "?"} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{cand?.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{c.source.replace("-", " ")}</p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Active thread */}
        <section className="flex flex-col">
          {active && activeCandidate ? (
            <>
              <header className="flex items-center gap-3 border-b border-border px-5 py-3">
                <UsamAvatar name={activeCandidate.name} />
                <div>
                  <p className="text-sm font-medium">{activeCandidate.name}</p>
                  <p className="text-xs text-muted-foreground">{activeCandidate.university}</p>
                </div>
              </header>
              <div className="flex-1 space-y-3 overflow-y-auto p-5">
                {thread.length === 0 && (
                  <p className="text-center text-xs text-muted-foreground">Send a message to start the conversation.</p>
                )}
                {thread.map((m) => (
                  <div key={m.id} className="flex justify-end">
                    <div className="max-w-[80%] rounded-2xl bg-usam-primary px-3 py-2 text-sm text-white">
                      {m.body}
                      <div className="mt-1 text-[10px] opacity-70">{fmtRelative(m.sentAt)}</div>
                    </div>
                  </div>
                ))}
              </div>
              <form
                className="border-t border-border p-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!text.trim()) return;
                  sendMessage(active.id, attachJob ? `${text}\n\n📎 Position description attached` : text);
                  setText("");
                }}
              >
                <label className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <input type="checkbox" checked={attachJob} onChange={(e) => setAttachJob(e.target.checked)} />
                  <Paperclip size={12} /> Attach position description
                </label>
                <div className="flex gap-2">
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm"
                  />
                  <UsamButton type="submit" leftIcon={Send}>Send</UsamButton>
                </div>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-10 text-center text-sm text-muted-foreground">
              Select a conversation to view messages.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
