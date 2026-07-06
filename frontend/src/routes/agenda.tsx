import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { CalendarPlus } from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { Footer } from "@/components/layout/Footer";
import { AgendaTimeline } from "@/components/agenda/AgendaTimeline";
import { IMPLEMENT_FAIR_AGENDA } from "@/data/agenda";

export const Route = createFileRoute("/agenda")({
  head: () => ({
    meta: [
      { title: "Program — Implement Fair Spring 2026" },
      {
        name: "description",
        content:
          "Full program of Implement Fair Spring 2026 at Cairo International Convention Centre — 17 sessions across 2 days.",
      },
      { property: "og:title", content: "Program — Implement Fair Spring 2026" },
      {
        property: "og:description",
        content: "17 sessions, 142 companies, 2 days. The full Implement Fair program.",
      },
    ],
  }),
  component: AgendaPage,
});

function AgendaPage() {
  const totalSessions = IMPLEMENT_FAIR_AGENDA.days.reduce((n, d) => n + d.sessions.length, 0);

  const downloadIcs = () => {
    toast.success("Agenda added to calendar", {
      description: "implement-fair-spring-2026.ics downloaded",
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicNavbar />
      <main>
        <section className="border-b border-border bg-gradient-to-b from-[#f7fafa] to-background">
          <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
            <div className="usam-section-label text-usam-primary">IMPLEMENT FAIR SPRING 2026</div>
            <h1 className="usam-page-title mt-3 text-4xl md:text-5xl">The full program.</h1>
            <p className="mt-4 max-w-2xl text-base text-muted-foreground md:text-lg">
              March 15–16 · Cairo International Convention Centre · 2 days, {totalSessions} sessions, 142
              companies.
            </p>
            <div className="mt-6">
              <button
                onClick={downloadIcs}
                className="inline-flex items-center gap-2 rounded-full border border-usam-primary/30 bg-card px-4 py-2 text-sm font-semibold text-usam-primary transition hover:bg-usam-primary hover:text-white"
              >
                <CalendarPlus size={16} /> Add full agenda to calendar
              </button>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-12 md:py-16">
          <AgendaTimeline />
        </section>
      </main>
      <Footer />
    </div>
  );
}
