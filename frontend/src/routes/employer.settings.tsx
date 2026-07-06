import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, Globe, Lock, CreditCard, Building2 } from "lucide-react";
import { useEmployerStore } from "@/stores/useEmployerStore";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamBadge } from "@/components/usam/UsamBadge";

export const Route = createFileRoute("/employer/settings")({
  head: () => ({ meta: [{ title: "Settings — Employer · USAM" }] }),
  component: EmployerSettings,
});

function EmployerSettings() {
  const { activeCompanyId, companies } = useEmployerStore();
  const company = companies.find((c) => c.id === activeCompanyId)!;
  const [notif, setNotif] = useState({ cv: true, meeting: true, message: true, daily: false });
  const [locale, setLocale] = useState("en");

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-6 py-8">
      <header>
        <p className="usam-section-label text-muted-foreground">BUSINESS</p>
        <h1 className="font-display text-3xl font-semibold">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Account preferences for {company.name} at Implement Fair Spring 2026.
        </p>
      </header>

      {/* Company */}
      <section className="usam-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <Building2 className="h-4 w-4 text-usam-primary" />
          <h2 className="font-display text-lg font-semibold">Company</h2>
        </div>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-muted-foreground">Name</dt><dd>{company.name}</dd></div>
          <div><dt className="text-muted-foreground">Industry</dt><dd>{company.industry}</dd></div>
          <div><dt className="text-muted-foreground">Headquarters</dt><dd>{company.hq}</dd></div>
          <div><dt className="text-muted-foreground">Booth tier</dt><dd><UsamBadge variant="gold">{company.tier}</UsamBadge></dd></div>
        </dl>
      </section>

      {/* Notifications */}
      <section className="usam-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <Bell className="h-4 w-4 text-usam-primary" />
          <h2 className="font-display text-lg font-semibold">Notifications</h2>
        </div>
        <ul className="space-y-3 text-sm">
          {[
            { k: "cv", label: "New CV received at your booth" },
            { k: "meeting", label: "Meeting requests & confirmations" },
            { k: "message", label: "New booth chat messages" },
            { k: "daily", label: "Daily AI digest (8:00 AM)" },
          ].map((row) => (
            <li key={row.k} className="flex items-center justify-between">
              <span>{row.label}</span>
              <label className="inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-usam-primary"
                  checked={(notif as never)[row.k]}
                  onChange={(e) => setNotif({ ...notif, [row.k]: e.target.checked })}
                />
              </label>
            </li>
          ))}
        </ul>
      </section>

      {/* Locale */}
      <section className="usam-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <Globe className="h-4 w-4 text-usam-primary" />
          <h2 className="font-display text-lg font-semibold">Language & region</h2>
        </div>
        <div className="flex gap-2">
          {[{ v: "en", l: "English" }, { v: "ar", l: "العربية" }].map((opt) => (
            <button
              key={opt.v}
              onClick={() => setLocale(opt.v)}
              className={`rounded-md border px-4 py-2 text-sm ${
                locale === opt.v
                  ? "border-usam-primary bg-usam-primary text-white"
                  : "border-border text-foreground hover:bg-muted"
              }`}
            >
              {opt.l}
            </button>
          ))}
        </div>
      </section>

      {/* Billing */}
      <section className="usam-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-usam-primary" />
          <h2 className="font-display text-lg font-semibold">Billing</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Sponsor package and invoices are managed by the Implement Fair organizing team.
        </p>
        <UsamButton variant="ghost" className="mt-3">Contact organizer</UsamButton>
      </section>

      {/* Security */}
      <section className="usam-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <Lock className="h-4 w-4 text-usam-primary" />
          <h2 className="font-display text-lg font-semibold">Security</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <UsamButton variant="ghost">Change password</UsamButton>
          <UsamButton variant="ghost">Enable 2FA</UsamButton>
        </div>
      </section>
    </div>
  );
}
