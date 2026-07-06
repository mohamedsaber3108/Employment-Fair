import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Download, Mail, Ban } from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { useAdminStore } from "@/stores/useAdminStore";

export const Route = createFileRoute("/owner/users")({
  head: () => ({ meta: [{ title: "All Users — USAM Owner" }] }),
  component: OwnerUsers,
});

type Tab = "all" | "candidates" | "employers" | "organizers";

function OwnerUsers() {
  const companies = useAdminStore((s) => s.companies);
  const events = useAdminStore((s) => s.events);
  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const users = useMemo(() => {
    const list: Array<{ id: string; name: string; email: string; role: Tab; status: string; reg: string; last: string }> = [];
    // candidates
    for (let i = 0; i < 24; i++) {
      list.push({
        id: `c_${i}`,
        name: ["Sara Ali", "Khalid Mohammed", "Reem Turki", "Ahmed Saleh", "Layla Nasser"][i % 5] + ` ${i + 1}`,
        email: `candidate${i + 1}@example.com`,
        role: "candidates",
        status: i % 11 === 0 ? "suspended" : "active",
        reg: new Date(Date.now() - i * 5 * 86400000).toLocaleDateString(),
        last: `${i + 1}h ago`,
      });
    }
    for (const c of companies) {
      list.push({
        id: `e_${c.id}`,
        name: `${c.name} (recruiter)`,
        email: `talent@${c.name.toLowerCase().replace(/[^a-z]/g, "")}.com`,
        role: "employers",
        status: "active",
        reg: "—",
        last: "2d ago",
      });
    }
    for (let i = 0; i < events.length; i++) {
      list.push({
        id: `o_${i}`,
        name: ["Nora Al-Khaled", "Tariq Yamani", "Hessa Al-Anzi"][i % 3],
        email: `organizer${i + 1}@usam.io`,
        role: "organizers",
        status: "active",
        reg: "—",
        last: "1h ago",
      });
    }
    return list;
  }, [companies, events]);

  const filtered = users.filter((u) => (tab === "all" || u.role === tab) && u.name.toLowerCase().includes(search.toLowerCase()));

  const toggle = (id: string) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  return (
    <PageWrapper
      title="All Users"
      description={`${users.length.toLocaleString()} users across all roles.`}
    >
      <div className="mb-4 inline-flex rounded-md bg-muted p-1 text-xs font-semibold">
        {(["all", "candidates", "employers", "organizers"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded px-3 py-1.5 capitalize transition-colors ${tab === t ? "bg-white text-foreground shadow-sm" : "text-muted-foreground"}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" className="rounded-md border border-border px-3 py-2 text-sm" />
        <select className="rounded-md border border-border bg-white px-2 py-2 text-xs"><option>Any status</option><option>Active</option><option>Suspended</option></select>
        <select className="rounded-md border border-border bg-white px-2 py-2 text-xs"><option>Any university</option><option>KSU</option><option>KAUST</option></select>
        <div className="ml-auto flex gap-2">
          {selected.size > 0 && (
            <>
              <span className="text-xs text-muted-foreground self-center">{selected.size} selected</span>
              <button className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-semibold"><Mail className="h-3 w-3" /> Email</button>
              <button className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-semibold text-red-600"><Ban className="h-3 w-3" /> Suspend</button>
            </>
          )}
          <button className="inline-flex items-center gap-1 rounded-md bg-usam-primary px-3 py-2 text-xs font-semibold text-white"><Download className="h-3 w-3" /> Export list</button>
        </div>
      </div>

      <div className="overflow-hidden rounded-card border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="w-10 px-3 py-3"></th>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Role</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Registered</th>
              <th className="px-4 py-3 text-left">Last Active</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, 40).map((u) => (
              <tr key={u.id} className="border-t border-border hover:bg-muted/30">
                <td className="px-3 py-3">
                  <input type="checkbox" checked={selected.has(u.id)} onChange={() => toggle(u.id)} />
                </td>
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                <td className="px-4 py-3 capitalize">{u.role.slice(0, -1)}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${u.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                    {u.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground text-xs">{u.reg}</td>
                <td className="px-4 py-3 text-muted-foreground text-xs">{u.last}</td>
                <td className="px-4 py-3 text-right">
                  <details className="relative inline-block text-left">
                    <summary className="cursor-pointer rounded px-2 py-1 text-xs text-muted-foreground hover:bg-muted">⋯</summary>
                    <div className="absolute right-0 z-10 mt-1 w-44 rounded-md border border-border bg-white py-1 text-xs shadow-lg">
                      <button className="block w-full px-3 py-1.5 text-left hover:bg-muted">View profile</button>
                      <button className="block w-full px-3 py-1.5 text-left hover:bg-muted">Change role</button>
                      <button className="block w-full px-3 py-1.5 text-left hover:bg-muted">Reset password</button>
                      <button className="block w-full px-3 py-1.5 text-left text-amber-700 hover:bg-muted">Suspend</button>
                      <button className="block w-full px-3 py-1.5 text-left text-red-600 hover:bg-muted">Delete account</button>
                    </div>
                  </details>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageWrapper>
  );
}
