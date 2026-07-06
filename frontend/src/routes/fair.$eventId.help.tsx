import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, ChevronUp, MessageCircle, Phone, Send } from "lucide-react";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamInput } from "@/components/usam/UsamInput";
import { useUIStore } from "@/stores/useUIStore";

export const Route = createFileRoute("/fair/$eventId/help")({
  head: () => ({ meta: [{ title: "Fair Help — USAM" }] }),
  component: HelpPage,
});

const FAQ = [
  { q: "How do I enter a booth?", a: "Open the Exhibition Hall, find the company, and click Enter Booth." },
  { q: "Can I book multiple meetings with the same company?", a: "Yes — but please give recruiters time between requests so the calendar stays healthy." },
  { q: "What if a recruiter doesn't respond in chat?", a: "Leave a message and they'll reply via USAM messages within a few hours." },
  { q: "How do I join a live session?", a: "Open the Sessions tab and look for the red Live badge. Click Join now to enter the stream." },
  { q: "Do I get points for visiting booths?", a: "Yes. Most fair actions earn USAM points: booth visits, CV drops, meetings, sessions, connections." },
  { q: "Can I edit a meeting after booking?", a: "You can cancel a meeting from My Meetings. To reschedule, cancel and book a new slot." },
  { q: "Is speed networking required?", a: "It's optional but a great way to make new connections quickly." },
  { q: "Are sessions recorded?", a: "Most keynotes and panels are. Recordings appear under the Sessions tab after they end." },
  { q: "How do employers see my profile?", a: "Only when you take an action: drop a CV, book a meeting, express interest, or chat with them." },
  { q: "Where do I see my fair badge?", a: "Open the Fair Hub home — your QR check-in badge is in the top bar of your dashboard." },
];

function HelpPage() {
  const [open, setOpen] = useState<number | null>(0);
  const addToast = useUIStore((s) => s.addToast);

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 space-y-10">
      <header>
        <h1 className="font-display text-2xl font-semibold">Help & support</h1>
        <p className="text-sm text-muted-foreground">Answers to common fair-day questions.</p>
      </header>

      <section>
        <h2 className="mb-3 font-display text-base font-semibold">Frequently asked questions</h2>
        <ul className="space-y-2">
          {FAQ.map((f, i) => (
            <li key={i} className="overflow-hidden rounded-xl border border-border bg-card">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-sm"
              >
                <span className="font-medium">{f.q}</span>
                {open === i ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {open === i && (
                <div className="border-t border-border bg-muted/30 px-4 py-3 text-sm text-foreground/80">
                  {f.a}
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <MessageCircle size={18} className="text-usam-primary" />
          <h3 className="mt-2 font-display text-base font-semibold">Chat with support</h3>
          <p className="mt-1 text-sm text-muted-foreground">Average wait: under 2 minutes.</p>
          <UsamButton variant="primary" size="sm" className="mt-3" onClick={() => addToast({ title: "Connecting you to support...", variant: "info" })}>
            Start chat
          </UsamButton>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <Phone size={18} className="text-usam-primary" />
          <h3 className="mt-2 font-display text-base font-semibold">Emergency contact</h3>
          <p className="mt-1 text-sm text-muted-foreground">For on-site emergencies during the fair.</p>
          <p className="mt-2 text-sm">📞 +20 800 USAM (8726)</p>
          <p className="text-xs text-muted-foreground">support@usam.events</p>
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-display text-base font-semibold">Report an issue</h2>
        <form
          className="space-y-3 rounded-2xl border border-border bg-card p-5"
          onSubmit={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLFormElement).reset();
            addToast({ title: "Report submitted", body: "Our team will review it shortly.", variant: "success" });
          }}
        >
          <UsamInput name="subject" placeholder="Short summary" required />
          <textarea
            name="details"
            rows={4}
            placeholder="What happened? Where in the fair?"
            className="w-full rounded-lg border border-border bg-background p-3 text-sm"
          />
          <div className="flex justify-end">
            <UsamButton type="submit" leftIcon={Send}>Submit report</UsamButton>
          </div>
        </form>
      </section>
    </div>
  );
}
