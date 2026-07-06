import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { useAdminStore } from "@/stores/useAdminStore";

export const Route = createFileRoute("/owner/sponsors")({
  head: () => ({ meta: [{ title: "Sponsor Packages — USAM Owner" }] }),
  component: OwnerSponsors,
});

const PACKAGES = [
  { tier: "Platinum", price: "$70k", features: ["Hero placement", "Keynote slot", "Unlimited recruiters", "AI top-match boost"], max: 4 },
  { tier: "Premium", price: "$40k", features: ["Featured booth", "Workshop slot", "10 recruiters", "Match boost"], max: 12 },
  { tier: "Featured", price: "$15k", features: ["Premium booth", "5 recruiters", "CV inbox"], max: 30 },
  { tier: "Basic", price: "$2k", features: ["Standard booth", "2 recruiters"], max: 100 },
];

function OwnerSponsors() {
  const inquiries = useAdminStore((s) => s.sponsorInquiries);

  return (
    <PageWrapper title="Sponsor Packages" description="Define tiers, manage active sponsors, and review inquiries.">
      <div className="rounded-card border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <h3 className="font-display text-base font-semibold">Current packages</h3>
          <button className="inline-flex items-center gap-1 rounded-md bg-usam-primary px-3 py-1.5 text-xs font-semibold text-white">
            <Plus className="h-3 w-3" /> Add new tier
          </button>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Tier</th>
              <th className="px-4 py-3 text-left">Price</th>
              <th className="px-4 py-3 text-left">Features</th>
              <th className="px-4 py-3 text-right">Max companies</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {PACKAGES.map((p) => (
              <tr key={p.tier} className="border-t border-border">
                <td className="px-4 py-3 font-medium">{p.tier}</td>
                <td className="px-4 py-3">{p.price}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{p.features.join(" · ")}</td>
                <td className="px-4 py-3 text-right">{p.max}</td>
                <td className="px-4 py-3 text-right text-xs"><button className="text-usam-primary hover:underline">Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 rounded-card border border-border bg-card">
        <div className="border-b border-border px-5 py-3">
          <h3 className="font-display text-base font-semibold">Active sponsors</h3>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Company</th>
              <th className="px-4 py-3 text-left">Tier</th>
              <th className="px-4 py-3 text-right">Events</th>
              <th className="px-4 py-3 text-left">Last paid</th>
              <th className="px-4 py-3 text-left">Renewal</th>
            </tr>
          </thead>
          <tbody>
            {[
              { co: "Tahaluf Digital", tier: "Platinum", evt: 6, paid: "Feb 2026", renew: "Feb 2027" },
              { co: "Aramco Digital", tier: "Premium", evt: 4, paid: "Jan 2026", renew: "Jan 2027" },
              { co: "STC Pay", tier: "Featured", evt: 3, paid: "Dec 2025", renew: "Jun 2026" },
            ].map((r) => (
              <tr key={r.co} className="border-t border-border">
                <td className="px-4 py-3 font-medium">{r.co}</td>
                <td className="px-4 py-3">{r.tier}</td>
                <td className="px-4 py-3 text-right">{r.evt}</td>
                <td className="px-4 py-3 text-muted-foreground">{r.paid}</td>
                <td className="px-4 py-3 text-muted-foreground">{r.renew}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 rounded-card border border-border bg-card">
        <div className="border-b border-border px-5 py-3">
          <h3 className="font-display text-base font-semibold">Sponsor inquiries</h3>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Company</th>
              <th className="px-4 py-3 text-left">Contact</th>
              <th className="px-4 py-3 text-left">Interested in</th>
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {inquiries.map((q) => (
              <tr key={q.id} className="border-t border-border">
                <td className="px-4 py-3 font-medium">{q.companyName}</td>
                <td className="px-4 py-3 text-muted-foreground text-xs">{q.contactEmail}</td>
                <td className="px-4 py-3 capitalize">{q.tier}</td>
                <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(q.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-800 capitalize">{q.status}</span>
                </td>
                <td className="px-4 py-3 text-right text-xs">
                  <button className="mr-1 text-emerald-700 hover:underline">Approve</button>
                  <button className="mr-1 text-usam-primary hover:underline">Schedule call</button>
                  <button className="text-muted-foreground hover:underline">Archive</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageWrapper>
  );
}
