import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Send, Paperclip } from "lucide-react";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useEmployerStore } from "@/stores/useEmployerStore";
import { useEventStore } from "@/stores/useEventStore";
import { MOCK_COMPANIES } from "@/data/companies";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamButton } from "@/components/usam/UsamButton";
import { fmtRelative } from "@/utils/formatters";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/candidate/messages")({
  head: () => ({ meta: [{ title: "Messages — USAM" }] }),
  component: CandidateMessagesPage,
});

type Filter = "all" | "connections" | "companies" | "recruiters";

function CandidateMessagesPage() {
  const candidateId = useCandidateStore((s) => s.profile.id);
  const myUserId = `user_${candidateId}`;
  const connections = useCandidateStore((s) => s.connections);
  const sendMsg = useCandidateStore((s) => s.sendCandidateMessage);
  const allMessages = useEmployerStore((s) => s.messages);
  const isEnded = useEventStore((s) => s.isEnded());
  const event = useEventStore((s) => s.currentEvent());
  const cvName = useCandidateStore((s) => s.profile.cvFileName);

  const [filter, setFilter] = useState<Filter>("all");
  const allowed = useMemo(
    () => connections.filter((c) => c.messagingEnabled),
    [connections],
  );
  const filtered = useMemo(() => {
    if (filter === "recruiters") return allowed.filter((c) => c.recruiterId);
    if (filter === "companies") return allowed.filter((c) => !c.recruiterId);
    if (filter === "connections") return allowed.filter((c) => c.status === "accepted");
    return allowed;
  }, [allowed, filter]);

  const [activeId, setActiveId] = useState<string | null>(filtered[0]?.id ?? null);
  const active = filtered.find((c) => c.id === activeId) ?? filtered[0];
  const activeCompany = active
    ? MOCK_COMPANIES.find((co) => co.id === active.companyId)
    : null;
  const thread = useMemo(
    () => allMessages.filter((m) => m.connectionId === active?.id),
    [allMessages, active?.id],
  );

  const [text, setText] = useState("");
  const [attachCV, setAttachCV] = useState(false);

  // 30-day post-fair window
  const closesAt = event
    ? new Date(new Date(event.endDate).getTime() + 30 * 86400_000)
    : null;
  const daysLeft = closesAt
    ? Math.max(0, Math.ceil((closesAt.getTime() - Date.now()) / 86400_000))
    : null;

  if (allowed.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h1 className="font-display text-2xl font-semibold">Your inbox</h1>
        <p className="mt-3 text-sm text-usam-text-muted">
          Your messages will appear here after you connect with companies.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      {isEnded && daysLeft !== null && (
        <div className="mb-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs text-amber-900">
          Post-fair messaging closes in {daysLeft} day{daysLeft === 1 ? "" : "s"}.
          Save your recruiter's LinkedIn before then.
        </div>
      )}

      <div className="grid h-[640px] gap-0 overflow-hidden rounded-card border border-usam-border bg-white md:grid-cols-[320px_1fr]">
        <aside className="flex flex-col overflow-hidden border-r border-usam-border">
          <header className="border-b border-usam-border px-4 py-3">
            <h2 className="font-display text-sm font-semibold">Conversations</h2>
            <div className="mt-2 flex flex-wrap gap-1 text-[11px]">
              {(["all", "connections", "companies", "recruiters"] as Filter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "rounded-full border px-2 py-0.5 capitalize",
                    filter === f
                      ? "border-usam-primary bg-usam-primary text-white"
                      : "border-usam-border text-usam-text-muted",
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </header>
          <ul className="flex-1 divide-y divide-usam-border overflow-y-auto">
            {filtered.map((c) => {
              const co = MOCK_COMPANIES.find((x) => x.id === c.companyId);
              const last = [...allMessages]
                .filter((m) => m.connectionId === c.id)
                .pop();
              const unread = allMessages.filter(
                (m) => m.connectionId === c.id && m.senderId !== myUserId && !m.readAt,
              ).length;
              return (
                <li key={c.id}>
                  <button
                    onClick={() => setActiveId(c.id)}
                    className={cn(
                      "flex w-full items-start gap-2 p-3 text-left",
                      active?.id === c.id ? "bg-usam-primary/5" : "hover:bg-usam-bg",
                    )}
                  >
                    <UsamAvatar name={co?.name ?? "?"} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <p className="truncate text-sm font-medium">{co?.name}</p>
                        {last && (
                          <span className="text-[10px] text-usam-text-muted">
                            {fmtRelative(last.sentAt)}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-usam-text-muted">
                        {last?.body ?? c.source.replace("-", " ")}
                      </p>
                    </div>
                    {unread > 0 && (
                      <span className="ml-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-usam-primary px-1 text-[10px] text-white">
                        {unread}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
            {filtered.length === 0 && (
              <li className="p-6 text-center text-xs text-usam-text-muted">
                No conversations match this filter.
              </li>
            )}
          </ul>
        </aside>

        <section className="flex flex-col">
          {active && activeCompany ? (
            <>
              <header className="flex items-center gap-3 border-b border-usam-border px-5 py-3">
                <UsamAvatar name={activeCompany.name} />
                <div className="flex-1">
                  <p className="text-sm font-semibold">{activeCompany.name}</p>
                  <p className="text-xs text-usam-text-muted">
                    {active.recruiterId ? "Recruiter" : "Company inbox"}
                  </p>
                </div>
                {isEnded && daysLeft !== null && (
                  <span className="text-[11px] text-usam-text-muted">
                    Closes in {daysLeft}d
                  </span>
                )}
              </header>
              <div className="flex-1 space-y-3 overflow-y-auto bg-usam-bg/40 p-5">
                {thread.length === 0 && (
                  <p className="text-center text-xs text-usam-text-muted">
                    Send a message to start the conversation.
                  </p>
                )}
                {thread.map((m) => {
                  const mine = m.senderId === myUserId;
                  return (
                    <div
                      key={m.id}
                      className={cn("flex", mine ? "justify-end" : "justify-start")}
                    >
                      <div
                        className={cn(
                          "max-w-[75%] rounded-2xl px-3 py-2 text-sm",
                          mine
                            ? "bg-usam-primary text-white"
                            : "bg-white text-usam-text shadow-usam-sm",
                        )}
                      >
                        {m.body}
                        <div
                          className={cn(
                            "mt-1 text-[10px]",
                            mine ? "text-white/70" : "text-usam-text-muted",
                          )}
                        >
                          {fmtRelative(m.sentAt)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <form
                className="border-t border-usam-border p-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!text.trim()) return;
                  const body = attachCV && cvName ? `${text}\n\n📎 CV attached: ${cvName}` : text;
                  sendMsg(active.id, body);
                  setText("");
                  setAttachCV(false);
                }}
              >
                {cvName && (
                  <label className="mb-2 flex items-center gap-2 text-xs text-usam-text-muted">
                    <input
                      type="checkbox"
                      checked={attachCV}
                      onChange={(e) => setAttachCV(e.target.checked)}
                    />
                    <Paperclip size={12} /> Attach my CV ({cvName})
                  </label>
                )}
                <div className="flex gap-2">
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 rounded-lg border border-usam-border bg-white px-3 py-2 text-sm"
                  />
                  <UsamButton type="submit" leftIcon={Send}>
                    Send
                  </UsamButton>
                </div>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-10 text-center text-sm text-usam-text-muted">
              Select a conversation to view messages.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
