import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { MapPin, Users, ArrowRight } from "lucide-react";
import { getFeaturedSessions, SESSION_TYPE_META } from "@/data/agenda";

const EASE = [0.22, 1, 0.36, 1] as const;

export function LandingAgendaSection() {
  const featured = getFeaturedSessions();
  return (
    <section className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-6 py-20 md:py-28">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="usam-section-label text-usam-primary">THE PROGRAM</div>
            <h2 className="mt-2 font-display text-3xl font-bold leading-tight md:text-4xl">
              What's on at Implement Fair
            </h2>
            <p className="mt-3 text-muted-foreground">
              17 sessions across 2 days. Open keynotes, hands-on workshops, speed networking, and more.
            </p>
          </div>
          <Link
            to="/agenda"
            className="group inline-flex items-center gap-1 text-sm font-semibold text-usam-primary"
          >
            View Full Program
            <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0">
          {featured.map((s, i) => {
            const meta = SESSION_TYPE_META[s.type];
            return (
              <motion.article
                key={s.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5, delay: i * 0.06, ease: EASE }}
                className="usam-card relative w-[80%] shrink-0 snap-start rounded-2xl border bg-card p-5 md:w-auto"
                style={{ borderLeft: `4px solid ${meta.border}` }}
              >
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className="inline-flex rounded-full px-2 py-0.5 font-semibold uppercase tracking-wide"
                    style={{ background: meta.chipBg, color: meta.chipText }}
                  >
                    {meta.label}
                  </span>
                  <span className="text-muted-foreground">{s.dayLabel}</span>
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold leading-tight">{s.title}</h3>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">{s.time}</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={12} /> {s.zone}
                  </span>
                  {s.speakers && (
                    <span className="inline-flex items-center gap-1">
                      <Users size={12} /> {s.speakers.length} speaker
                      {s.speakers.length === 1 ? "" : "s"}
                    </span>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
