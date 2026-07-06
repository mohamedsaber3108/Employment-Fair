import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Clipboard, Lock, Upload } from "lucide-react";
import { useFeatureGate } from "@/utils/featureGates";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useUIStore } from "@/stores/useUIStore";
import { MOCK_COMPANIES } from "@/data/companies";
import { UsamButton } from "@/components/usam/UsamButton";

export const Route = createFileRoute("/candidate/prepare")({
  head: () => ({ meta: [{ title: "Prepare for the Fair — USAM" }] }),
  component: PreparePage,
});

function PreparePage() {
  const allowed = useFeatureGate("prepare_hub.access");
  if (!allowed) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center">
        <Lock size={32} className="mx-auto text-usam-text-muted" />
        <h1 className="mt-4 font-display text-2xl font-semibold">Prepare Hub is available before the fair</h1>
        <p className="mt-2 text-sm text-usam-text-muted">
          Once the event is published, you'll see your full prep checklist here.
        </p>
      </div>
    );
  }
  return <PrepareContent />;
}

function PrepareContent() {
  const saved = useCandidateStore((s) => s.savedCompanies);
  const profile = useCandidateStore((s) => s.profile);
  const update = useCandidateStore((s) => s.updateProfile);
  const meetings = useCandidateStore((s) => s.meetings);
  const addToast = useUIStore((s) => s.addToast);

  const cvDone = !!profile.cvFileName;
  const meetingsBooked = meetings.length;
  const sections = [
    { done: saved.length >= 3 },
    { done: cvDone },
    { done: meetingsBooked >= 2 },
    { done: true },
    { done: true },
  ];
  const completed = sections.filter((s) => s.done).length;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-6 py-10">
      <header>
        <h1 className="font-display text-3xl font-semibold">Prepare for the Fair</h1>
        <p className="mt-1 text-sm text-usam-text-muted">
          {completed} of {sections.length} steps complete
        </p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-usam-light">
          <div
            className="h-full bg-usam-primary transition-[width]"
            style={{ width: `${(completed / sections.length) * 100}%` }}
          />
        </div>
      </header>

      <Section title="1. Research your target companies">
        <p className="text-sm text-usam-text-muted">
          You've researched {Math.min(saved.length, 5)} of {Math.max(saved.length, 5)} saved companies.
        </p>
        <ul className="mt-3 space-y-2">
          {saved.slice(0, 5).map((id) => {
            const c = MOCK_COMPANIES.find((co) => co.id === id);
            return (
              <li key={id} className="rounded-xl border border-usam-border p-3 text-sm">
                <div className="font-semibold">{c?.name}</div>
                <ul className="mt-2 space-y-1 text-xs text-usam-text-muted">
                  <li>· Read their company overview</li>
                  <li>· Check their open positions</li>
                  <li>· Note 2 questions to ask</li>
                </ul>
              </li>
            );
          })}
          {saved.length === 0 && (
            <li className="text-sm text-usam-text-muted">
              Save some companies from Discover to add them here.
            </li>
          )}
        </ul>
      </Section>

      <Section title="2. Your fair day schedule">
        <p className="text-sm text-usam-text-muted">
          {meetingsBooked} meeting{meetingsBooked === 1 ? "" : "s"} booked.
        </p>
        <UsamButton
          variant="ghost"
          className="mt-3"
          onClick={() => addToast({ title: "Preparing your schedule…", variant: "info" })}
        >
          Export planner
        </UsamButton>
      </Section>

      <Section title="3. CV readiness">
        {cvDone ? (
          <div className="flex items-center gap-2 text-sm text-usam-success">
            <CheckCircle2 size={18} /> Your CV is ready — {profile.cvFileName}
          </div>
        ) : (
          <button
            onClick={() => {
              update({ cvFileName: "my-cv.pdf" });
              addToast({ title: "CV uploaded", variant: "success" });
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-usam-border p-6 text-sm text-usam-text-muted hover:border-usam-primary"
          >
            <Upload size={16} /> Upload your CV
          </button>
        )}
        <div className="mt-4 rounded-xl bg-usam-light p-4 text-sm">
          <div className="font-semibold">CV strength score: 70 / 100</div>
          <ul className="mt-2 list-disc pl-5 text-xs text-usam-text-muted">
            <li>Use one page if you have under 5 years experience.</li>
            <li>Lead with measurable outcomes, not responsibilities.</li>
            <li>Avoid graphics — many ATS systems will reject them.</li>
            <li>Localize: list both English and Arabic names if available.</li>
            <li>Update LinkedIn before the fair — recruiters always check.</li>
          </ul>
        </div>
      </Section>

      <Section title="4. 30-second pitch builder">
        <PitchBuilder />
      </Section>

      <Section title="5. Fair day logistics">
        <ul className="space-y-1 text-sm text-usam-text-muted">
          <li>· Bring printed copies of your CV</li>
          <li>· Charge your phone — many booths use QR check-ins</li>
          <li>· Wear smart-casual</li>
          <li>· Arrive 15 minutes early to claim your badge</li>
        </ul>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-usam-border bg-white p-6 shadow-usam-sm">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function PitchBuilder() {
  const profile = useCandidateStore((s) => s.profile);
  const addToast = useUIStore((s) => s.addToast);
  const [looking, setLooking] = useState("a software engineer internship");
  const skill = profile.skills[0] ?? "problem solving";
  const pitch = `Hi, I'm ${profile.name}, a ${profile.major} student at ${profile.university}. I'm looking for ${looking}, and I'm strongest in ${skill}.`;

  return (
    <div className="space-y-3">
      <label className="block text-sm">
        <span className="text-xs uppercase tracking-wider text-usam-text-muted">
          What are you looking for?
        </span>
        <input
          value={looking}
          onChange={(e) => setLooking(e.target.value)}
          className="usam-input mt-1"
        />
      </label>
      <blockquote className="rounded-xl bg-usam-light p-4 text-sm italic">
        "{pitch}"
      </blockquote>
      <UsamButton
        variant="secondary"
        leftIcon={Clipboard}
        onClick={() => {
          navigator.clipboard?.writeText(pitch);
          addToast({ title: "Copied to clipboard", variant: "success" });
        }}
      >
        Copy pitch
      </UsamButton>
    </div>
  );
}
