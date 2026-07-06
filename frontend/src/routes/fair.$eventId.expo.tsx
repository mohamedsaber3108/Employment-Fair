import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Bookmark, Map as MapIcon, Search, LayoutGrid, Trophy } from "lucide-react";
import { MOCK_BOOTHS, MOCK_COMPANIES } from "@/data/companies";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { useTopCompanyMatches } from "@/hooks/useAIMatch";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { UsamButton } from "@/components/usam/UsamButton";
import { UsamInput } from "@/components/usam/UsamInput";
import { MatchScoreRing } from "@/components/usam/MatchScoreRing";
import { UsamAvatar } from "@/components/usam/UsamAvatar";

export const Route = createFileRoute("/fair/$eventId/expo")({
  head: () => ({ meta: [{ title: "Exhibition Hall — USAM" }] }),
  component: ExpoHall,
});

type View = "grid" | "map";

function ExpoHall() {
  const { eventId } = useParams({ from: "/fair/$eventId/expo" });
  const [view, setView] = useState<View>("grid");
  const [search, setSearch] = useState("");
  const [openNow, setOpenNow] = useState(false);
  const [tier, setTier] = useState<string>("all");
  const [industry, setIndustry] = useState<string>("all");

  const savedCompanies = useCandidateStore((s) => s.savedCompanies);
  const toggleSave = useCandidateStore((s) => s.toggleSaveCompany);
  const matches = useTopCompanyMatches(MOCK_COMPANIES.length);
  const matchByCo = useMemo(() => {
    const m = new Map<string, number>();
    matches.forEach((x) => m.set(x.company.id, x.match.score));
    return m;
  }, [matches]);

  const industries = useMemo(
    () => Array.from(new Set(MOCK_COMPANIES.map((c) => c.industry))).slice(0, 8),
    [],
  );

  const visible = useMemo(() => {
    return MOCK_BOOTHS
      .map((b) => ({ booth: b, company: MOCK_COMPANIES.find((c) => c.id === b.companyId)! }))
      .filter(({ booth, company }) => {
        if (openNow && booth.status !== "live") return false;
        if (tier !== "all" && company.tier !== tier) return false;
        if (industry !== "all" && company.industry !== industry) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          if (!company.name.toLowerCase().includes(q) && !company.industry.toLowerCase().includes(q)) return false;
        }
        return true;
      });
  }, [openNow, tier, industry, search]);

  // Rotating "now popular" banner
  const [popIdx, setPopIdx] = useState(0);
  const topActive = useMemo(
    () => [...MOCK_BOOTHS].sort((a, b) => (b.stats.activeNow ?? 0) - (a.stats.activeNow ?? 0)).slice(0, 4),
    [],
  );
  useEffect(() => {
    const id = setInterval(() => setPopIdx((i) => (i + 1) % topActive.length), 6000);
    return () => clearInterval(id);
  }, [topActive.length]);
  const popular = topActive[popIdx];
  const popularCo = popular && MOCK_COMPANIES.find((c) => c.id === popular.companyId);

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-6">
      {/* Toolbar */}
      <div className="sticky top-[57px] z-20 -mx-6 mb-4 border-b border-border bg-background/95 px-6 py-3 backdrop-blur">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <UsamInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search companies or industries..."
              className="pl-9"
            />
          </div>
          <select value={industry} onChange={(e) => setIndustry(e.target.value)} className="rounded-full border border-border bg-background px-3 py-1.5 text-xs">
            <option value="all">All industries</option>
            {industries.map((i) => <option key={i} value={i}>{i}</option>)}
          </select>
          <select value={tier} onChange={(e) => setTier(e.target.value)} className="rounded-full border border-border bg-background px-3 py-1.5 text-xs">
            <option value="all">All tiers</option>
            <option value="platinum">Platinum</option>
            <option value="featured">Featured</option>
            <option value="basic">Basic</option>
          </select>
          <button
            onClick={() => setOpenNow((v) => !v)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium ${
              openNow ? "bg-usam-success text-white" : "border border-border"
            }`}
          >
            ● Open now
          </button>
          <div className="flex items-center gap-1 rounded-md border border-border p-0.5">
            <button onClick={() => setView("grid")} className={`rounded p-1.5 ${view === "grid" ? "bg-muted" : ""}`}>
              <LayoutGrid size={14} />
            </button>
            <button onClick={() => setView("map")} className={`rounded p-1.5 ${view === "map" ? "bg-muted" : ""}`}>
              <MapIcon size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <section>
          {popular && popularCo && (
            <div className="mb-4 flex items-center gap-3 rounded-2xl border border-usam-primary/30 bg-usam-accent-soft/40 px-4 py-2.5 text-sm">
              <UsamBadge variant="warning">Now popular</UsamBadge>
              <p>
                <strong>{popularCo.name}</strong> has <strong>{popular.stats.activeNow}</strong> people in their booth right now
              </p>
            </div>
          )}

          {view === "grid" ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map(({ booth, company }) => {
                const saved = savedCompanies.includes(company.id);
                const score = matchByCo.get(company.id) ?? 0;
                return (
                  <article key={booth.id} className="rounded-2xl border border-border bg-card p-4 transition hover:shadow-usam-md">
                    <header className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-usam-accent-soft text-xl">
                          {company.logoUrl}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{company.name}</p>
                          <p className="text-xs text-muted-foreground">{company.industry}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleSave(company.id)}
                        className={`shrink-0 rounded-full p-1.5 ${saved ? "text-usam-gold" : "text-muted-foreground hover:text-usam-primary"}`}
                        aria-label={saved ? "Remove bookmark" : "Save company"}
                      >
                        <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
                      </button>
                    </header>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                      {company.tier === "platinum" && <UsamBadge variant="gold">Platinum</UsamBadge>}
                      {company.tier === "featured" && <UsamBadge variant="accent">Featured</UsamBadge>}
                      <span className="inline-flex items-center gap-1">
                        <span className={`h-2 w-2 rounded-full ${booth.status === "live" ? "bg-usam-success live-pulse" : "bg-muted-foreground"}`} />
                        <span className={booth.status === "live" ? "text-usam-success" : "text-muted-foreground"}>
                          {booth.status === "live" ? "Open" : "Closed"}
                        </span>
                      </span>
                      <span className="text-muted-foreground">· {booth.stats.activeNow ?? 0} visiting</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <MatchScoreRing score={score} size="sm" />
                      <Link to="/fair/$eventId/expo/$boothId" params={{ eventId, boothId: booth.id }}>
                        <UsamButton size="sm" variant="primary">Enter booth</UsamButton>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <MapView visible={visible} eventId={eventId} savedCompanies={savedCompanies} search={search} />
          )}
        </section>

        {/* Leaderboard sidebar */}
        <aside className="hidden lg:block">
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <Trophy size={14} className="text-usam-gold" />
              <h3 className="text-sm font-semibold">Most active today</h3>
            </div>
            <ol className="mt-3 space-y-2 text-xs">
              {["Layla M.", "Omar A.", "Reem S.", "Karim B.", "Dana H.", "Sara K.", "Tariq Z.", "Noura B.", "Faisal R.", "Mariam T."].map((n, i) => (
                <li key={n} className="flex items-center gap-2">
                  <span className="w-5 text-muted-foreground">#{i + 1}</span>
                  <UsamAvatar name={n} size="xs" />
                  <span className="flex-1">{n}</span>
                  <span className="text-muted-foreground">{420 - i * 28}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 rounded-lg bg-usam-accent-soft px-3 py-2 text-center text-xs font-medium text-usam-primary">
              You're ranked <strong>#23</strong>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

// ─────────── MAP VIEW (SVG floor plan) ───────────

const SECTIONS = [
  { id: "A", label: "Hall A", x: 30, y: 60, w: 360, h: 200 },
  { id: "B", label: "Hall B", x: 410, y: 60, w: 360, h: 200 },
  { id: "S", label: "Main Stage", x: 30, y: 290, w: 340, h: 140 },
  { id: "L", label: "Lounge", x: 390, y: 290, w: 380, h: 140 },
];

function MapView({
  visible,
  eventId,
  savedCompanies,
  search,
}: {
  visible: Array<{ booth: (typeof MOCK_BOOTHS)[number]; company: (typeof MOCK_COMPANIES)[number] }>;
  eventId: string;
  savedCompanies: string[];
  search: string;
}) {
  const [tooltipId, setTooltipId] = useState<string | null>(null);

  const positioned = useMemo(() => {
    return visible.map((v, i) => {
      const sec = SECTIONS[i % 4];
      const cols = 5;
      const col = (i % cols);
      const row = Math.floor((i / cols) % 3);
      const x = sec.x + 16 + col * 60;
      const y = sec.y + 28 + row * 50;
      return { ...v, x, y };
    });
  }, [visible]);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card p-3">
      <svg viewBox="0 0 800 460" className="w-full">
        {SECTIONS.map((s) => (
          <g key={s.id}>
            <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={12} fill="hsl(var(--muted))" stroke="hsl(var(--border))" />
            <text x={s.x + 12} y={s.y + 22} fontSize={12} fontWeight={600} fill="currentColor" opacity={0.6}>
              {s.label}
            </text>
          </g>
        ))}
        {positioned.map(({ booth, company, x, y }) => {
          const saved = savedCompanies.includes(company.id);
          const highlighted = search && company.name.toLowerCase().includes(search.toLowerCase());
          const open = booth.status === "live";
          const fill =
            company.tier === "featured"
              ? "#0a2d2b"
              : company.tier === "basic"
                ? "#9aa3a1"
                : "#1f6b66";
          return (
            <g
              key={booth.id}
              transform={`translate(${x}, ${y})`}
              onMouseEnter={() => setTooltipId(booth.id)}
              onMouseLeave={() => setTooltipId(null)}
              style={{ cursor: "pointer", opacity: open ? 1 : 0.5 }}
            >
              <rect
                width={48}
                height={36}
                rx={6}
                fill={fill}
                stroke={
                  highlighted
                    ? "#c5a059"
                    : company.tier === "platinum"
                      ? "#c5a059"
                      : "transparent"
                }
                strokeWidth={highlighted ? 3 : company.tier === "platinum" ? 2 : 0}
              />
              <text x={24} y={22} fontSize={9} textAnchor="middle" fill="white" fontWeight={600}>
                {company.name.split(" ")[0].slice(0, 5)}
              </text>
              {saved && (
                <text x={42} y={10} fontSize={10} textAnchor="middle">⭐</text>
              )}
              {tooltipId === booth.id && (
                <g transform="translate(56, -4)">
                  <rect width={180} height={70} rx={6} fill="white" stroke="hsl(var(--border))" />
                  <text x={10} y={20} fontSize={11} fontWeight={600} fill="hsl(var(--foreground))">
                    {company.name}
                  </text>
                  <text x={10} y={36} fontSize={10} fill={open ? "#1f8a3a" : "#888"}>
                    {open ? "● Open" : "● Closed"}
                  </text>
                  <foreignObject x={10} y={42} width={160} height={24}>
                    <Link
                      to="/fair/$eventId/expo/$boothId"
                      params={{ eventId, boothId: booth.id }}
                      className="text-[11px] font-semibold text-usam-primary hover:underline"
                    >
                      Visit booth →
                    </Link>
                  </foreignObject>
                </g>
              )}
            </g>
          );
        })}
      </svg>
      <p className="mt-2 text-xs text-muted-foreground">
        ⭐ saved · gold border = platinum sponsor · faded = closed
      </p>
    </div>
  );
}
