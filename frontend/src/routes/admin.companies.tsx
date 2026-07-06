import { createFileRoute } from "@tanstack/react-router";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { useAdminStore } from "@/stores/useAdminStore";

export const Route = createFileRoute("/admin/companies")({
  head: () => ({ meta: [{ title: "Companies — USAM Admin" }] }),
  component: AdminCompanies,
});

function AdminCompanies() {
  const companies = useAdminStore((s) => s.companies);
  return (
    <PageWrapper title="All Companies" description="Roster across every edition.">
      <div className="overflow-hidden rounded-card border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Company</th>
              <th className="px-4 py-3 text-left">Industry</th>
              <th className="px-4 py-3 text-left">Tier</th>
              <th className="px-4 py-3 text-left">HQ</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((c) => (
              <tr key={c.id} className="border-t border-border hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{c.industry}</td>
                <td className="px-4 py-3 capitalize">{c.tier}</td>
                <td className="px-4 py-3 text-muted-foreground">{c.hq}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageWrapper>
  );
}
