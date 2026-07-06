import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Sparkles,
  Users,
  Map,
  Calendar,
  Coffee,
  Award,
  ArrowRight,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

const FEATURES = [
  { icon: Sparkles, label: "AI Match" },
  { icon: Users, label: "Smart Queue" },
  { icon: Map, label: "Hall Map" },
  { icon: Calendar, label: "Live Sessions" },
  { icon: Coffee, label: "Networking Lounge" },
  { icon: Award, label: "Offer Pipeline" },
];

export function LandingFeaturesSection() {
  return (
    <section className="border-t border-border bg-[#f7fafa]">
      <div className="mx-auto max-w-7xl px-6 py-20 md:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <div className="usam-section-label text-usam-primary">PLATFORM FEATURES</div>
          <h2 className="mt-2 font-display text-3xl font-bold leading-tight md:text-4xl">
            Everything in one place.
          </h2>
          <p className="mt-3 text-muted-foreground">
            USAM handles the full fair experience — from your first browse to your final offer.
          </p>
        </div>

        <div className="mt-12 -mx-6 flex gap-3 overflow-x-auto px-6 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:px-0 md:overflow-visible">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.label}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: i * 0.05, ease: EASE }}
                className="usam-card flex min-w-[160px] flex-col items-center gap-3 rounded-2xl border border-border bg-card px-6 py-8 text-center"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-usam-primary/10 text-usam-primary">
                  <Icon size={22} />
                </div>
                <div className="font-display text-sm font-semibold">{f.label}</div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/features"
            className="group inline-flex items-center gap-1 text-sm font-semibold text-usam-primary"
          >
            Explore all features
            <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
