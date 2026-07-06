import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { MOCK_COMPANIES, MOCK_JOBS } from "@/data/companies";
import { CompanyCard } from "@/components/common/CompanyCard";
import { Chip } from "@/components/usam/Chip";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useTopCompanyMatches } from "@/hooks/useAIMatch";

export const Route = createFileRoute("/candidate/discover/companies")({
  head: () => ({ meta: [{ title: "Companies at the Fair — USAM" }] }),
  component: CompaniesPage,
});

type SortKey = "match" | "alpha" | "tier";
const TIER_RANK = { platinum: 4, premium: 3, featured: 2, basic: 1 } as const;

function CompaniesPage() {
  const navigate = useNavigate();
  const savedCompanies = useCandidateStore((s) => s.savedCompanies);
  const toggleSave = useCandidateStore((s) => s.toggleSaveCompany);
  const matches = useTopCompanyMatches(MOCK_COMPANIES.length);

  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState<string | null>(null);
  const [tier, setTier] = useState<string | null>(null);
  const [onlySaved, setOnlySaved] = useState(false);
  const [sort, setSort] = useState<SortKey>("match");

  const industries = useMemo(
    () => Array.from(new Set(MOCK_COMPANIES.map((c) => c.industry))),
    [],
  );

  const list = useMemo(() => {
    const matchMap = new Map(matches.map((m) => [m.company.id, m.match.score]));
    let items = MOCK_COMPANIES.filter((c) => {
      if (query && !c.name.toLowerCase().includes(query.toLowerCase())) return false;
      if (industry && c.industry !== industry) return false;
      if (tier && c.tier !== tier) return false;
      if (onlySaved && !savedCompanies.includes(c.id)) return false;
      return true;
    });
    if (sort === "match") items.sort((a, b) => (matchMap.get(b.id) ?? 0) - (matchMap.get(a.id) ?? 0));
    if (sort === "alpha") items.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "tier") items.sort((a, b) => TIER_RANK[b.tier] - TIER_RANK[a.tier]);
    return items;
  }, [query, industry, tier, onlySaved, sort, matches, savedCompanies]);

  const activeChips = [
    industry && { label: `Industry: ${industry}`, clear: () => setIndustry(null) },
    tier && { label: `Tier: ${tier}`, clear: () => setTier(null) },
    onlySaved && { label: "Saved by you", clear: () => setOnlySaved(false) },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-usam-text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search companies"
            className="w-full rounded-full border border-usam-border bg-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-usam-primary"
          />
        </div>
        <select
          value={industry ?? ""}
          onChange={(e) => setIndustry(e.target.value || null)}
          className="rounded-full border border-usam-border bg-white px-3 py-2 text-sm"
        >
          <option value="">All industries</option>
          {industries.map((i) => <option key={i}>{i}</option>)}
        </select>
        <select
          value={tier ?? ""}
          onChange={(e) => setTier(e.target.value || null)}
          className="rounded-full border border-usam-border bg-white px-3 py-2 text-sm"
        >
          <option value="">All tiers</option>
          {Object.keys(TIER_RANK).map((t) => <option key={t}>{t}</option>)}
        </select>
        <label className="inline-flex items-center gap-2 rounded-full border border-usam-border bg-white px-3 py-2 text-sm">
          <input type="checkbox" checked={onlySaved} onChange={(e) => setOnlySaved(e.target.checked)} />
          Saved by you
        </label>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className="rounded-full border border-usam-border bg-white px-3 py-2 text-sm"
        >
          <option value="match">Best Match</option>
          <option value="alpha">Alphabetical</option>
          <option value="tier">Tier</option>
        </select>
      </div>

      {activeChips.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {activeChips.map((c) => (
            <button
              key={c.label}
              onClick={c.clear}
              className="inline-flex items-center gap-1 rounded-full bg-usam-light px-3 py-1 text-xs font-medium text-usam-primary"
            >
              {c.label}
              <X size={12} />
            </button>
          ))}
        </div>
      )}

      <div className="text-xs text-usam-text-muted">{list.length} companies</div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => (
          <CompanyCard
            key={c.id}
            company={c}
            openRolesCount={MOCK_JOBS.filter((j) => j.companyId === c.id).length}
            saved={savedCompanies.includes(c.id)}
            onToggleSave={() => toggleSave(c.id)}
            onViewBooth={() =>
              navigate({ to: "/candidate/discover/companies/$id", params: { id: c.id } })
            }
          />
        ))}
        {list.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-usam-border p-10 text-center text-sm text-usam-text-muted">
            No companies match these filters.
          </div>
        )}
      </div>
    </div>
  );
}
