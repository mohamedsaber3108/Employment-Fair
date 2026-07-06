import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { StatCard } from "@/components/data-display/StatCard";

export const Route = createFileRoute("/owner/billing")({
  head: () => ({ meta: [{ title: "Revenue & Billing — USAM Owner" }] }),
  component: OwnerBilling,
});

const MONTHLY = [
  { m: "Jan", v: 42 }, { m: "Feb", v: 58 }, { m: "Mar", v: 71 },
  { m: "Apr", v: 65 }, { m: "May", v: 88 }, { m: "Jun", v: 102 },
  { m: "Jul", v: 96 }, { m: "Aug", v: 134 }, { m: "Sep", v: 158 },
  { m: "Oct", v: 142 }, { m: "Nov", v: 187 }, { m: "Dec", v: 210 },
];

const PACKAGES = [
  { co: "Tahaluf Digital", pkg: "Platinum", evt: "Spring 2026", amt: "$70k", status: "paid" },
  { co: "Aramco Digital", pkg: "Premium", evt: "Spring 2026", amt: "$40k", status: "paid" },
  { co: "STC Pay", pkg: "Featured", evt: "Spring 2026", amt: "$15k", status: "pending" },
  { co: "Careem", pkg: "Premium", evt: "Jeddah 2025", amt: "$40k", status: "paid" },
  { co: "Sary", pkg: "Featured", evt: "Spring 2026", amt: "$15k", status: "cancelled" },
];

function OwnerBilling() {
  return (
    <PageWrapper
      title="Revenue & Billing"
      description="Sponsor packages, invoices, and revenue trend. Mock data — billing connects when backend is enabled."
      actions={
        <button className="inline-flex items-center gap-1 rounded-md bg-usam-primary px-3.5 py-2 text-xs font-semibold text-white">
          <Download className="h-3 w-3" /> Export billing report
        </button>
      }
    >
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="YTD Revenue" value="$934k" />
        <StatCard label="Packages Sold" value={95} />
        <StatCard label="Outstanding" value="$28k" />
        <StatCard label="Avg. Deal Size" value="$9.8k" />
      </div>

      <div className="mt-6 rounded-card border border-border bg-card p-6">
        <h2 className="font-display text-lg font-semibold">Monthly revenue</h2>
        <p className="text-xs text-muted-foreground">USD thousands</p>
        <div className="mt-4 h-64">
          <ResponsiveContainer>
            <BarChart data={MONTHLY}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="m" fontSize={11} />
              <YAxis fontSize={11} />
              <Tooltip />
              <Bar dataKey="v" fill="#0a2d2b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-border bg-card">
        <div className="border-b border-border px-5 py-3">
          <h3 className="font-display text-base font-semibold">Sponsor packages sold</h3>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Company</th>
              <th className="px-4 py-3 text-left">Package</th>
              <th className="px-4 py-3 text-left">Event</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {PACKAGES.map((p, i) => (
              <tr key={i} className="border-t border-border">
                <td className="px-4 py-3 font-medium">{p.co}</td>
                <td className="px-4 py-3">{p.pkg}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.evt}</td>
                <td className="px-4 py-3 text-right">{p.amt}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                    p.status === "paid" ? "bg-emerald-100 text-emerald-700" :
                    p.status === "pending" ? "bg-amber-100 text-amber-800" :
                    "bg-gray-200 text-gray-600"
                  }`}>{p.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 rounded-card border border-amber-200 bg-amber-50 p-5">
        <h3 className="font-display text-base font-semibold text-amber-900">Outstanding invoices</h3>
        <ul className="mt-3 space-y-2 text-sm">
          <li className="flex justify-between"><span>STC Pay — Featured (Spring 2026)</span><span className="font-semibold">$15k · due 12 days</span></li>
          <li className="flex justify-between"><span>Sary — Basic (Jeddah 2026)</span><span className="font-semibold">$8k · due 25 days</span></li>
          <li className="flex justify-between"><span>Talabat — Premium (Spring 2026)</span><span className="font-semibold">$5k · overdue 4 days</span></li>
        </ul>
      </div>
    </PageWrapper>
  );
}
