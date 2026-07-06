import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import {
  Building2,
  Briefcase,
  BookOpen,
  User,
  LayoutGrid,
  Clock,
} from "lucide-react";
import { MOCK_COMPANIES, MOCK_JOBS } from "@/data/companies";
import { MOCK_SESSIONS } from "@/data/sessions";
import { useAuthStore } from "@/stores/useAuthStore";

const RECENT_KEY = "usam.search.recent";

type PaletteItem = {
  id: string;
  title: string;
  subtitle: string;
  icon: typeof Building2;
  to: string;
  params?: Record<string, string>;
  group: string;
};

const PAGES_BY_ROLE: Record<string, Array<{ title: string; subtitle: string; to: string }>> = {
  candidate: [
    { title: "Go to My Applications", subtitle: "Track interviews and offers", to: "/candidate/applications" },
    { title: "Go to AI Matches", subtitle: "Bidirectional match breakdown", to: "/candidate/matches" },
    { title: "Go to Pitch Builder", subtitle: "Craft your 60-second pitch", to: "/candidate/pitch" },
    { title: "Go to Notifications", subtitle: "All alerts and reminders", to: "/candidate/notifications" },
    { title: "Go to Profile", subtitle: "Edit your candidate profile", to: "/candidate/profile" },
  ],
  employer: [
    { title: "Go to Booth Setup", subtitle: "Configure your fair booth", to: "/employer/booth" },
    { title: "Go to Talent Pipeline", subtitle: "Kanban of leads and interviews", to: "/employer/talent" },
    { title: "Go to Analytics", subtitle: "Booth and reach metrics", to: "/employer/analytics" },
    { title: "Go to Messages", subtitle: "Recruiter inbox", to: "/employer/messages" },
  ],
  admin: [
    { title: "Go to Platform Overview", subtitle: "Live ops snapshot", to: "/admin" },
    { title: "Go to Event Builder", subtitle: "Create a new fair", to: "/admin/builder" },
  ],
  owner: [
    { title: "Go to Owner Overview", subtitle: "MAU and revenue", to: "/owner" },
    { title: "Go to Feature Flags", subtitle: "Global toggles", to: "/owner/flags" },
  ],
};

function loadRecent(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]").slice(0, 5);
  } catch {
    return [];
  }
}

function pushRecent(q: string) {
  if (!q.trim()) return;
  const prev = loadRecent().filter((s) => s !== q);
  localStorage.setItem(RECENT_KEY, JSON.stringify([q, ...prev].slice(0, 5)));
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const navigate = useNavigate();
  const role = useAuthStore((s) => s.currentUser?.role) ?? "candidate";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) setRecent(loadRecent());
    else setQuery("");
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const pages = (PAGES_BY_ROLE[role] || []).map((p) => ({
      id: `page-${p.to}`,
      title: p.title,
      subtitle: p.subtitle,
      icon: LayoutGrid,
      to: p.to,
      group: "Pages",
    }));
    const companies = MOCK_COMPANIES.map((c) => ({
      id: `co-${c.id}`,
      title: c.name,
      subtitle: `${c.industry} • ${c.hq}`,
      icon: Building2,
      to: "/candidate/companies/$companyId",
      params: { companyId: c.id },
      group: "Companies",
    }));
    const jobs = MOCK_JOBS.map((j) => {
      const co = MOCK_COMPANIES.find((c) => c.id === j.companyId);
      return {
        id: `job-${j.id}`,
        title: j.title,
        subtitle: `${co?.name ?? "Company"} • ${j.location}`,
        icon: Briefcase,
        to: "/candidate/jobs/$jobId",
        params: { jobId: j.id },
        group: "Open positions",
      };
    });
    const sessions = MOCK_SESSIONS.map((s) => ({
      id: `sess-${s.id}`,
      title: s.title,
      subtitle: `${s.type} • ${s.room}`,
      icon: BookOpen,
      to: "/candidate/sessions/$sessionId",
      params: { sessionId: s.id },
      group: "Sessions",
    }));
    const speakers = Array.from(
      new Map(MOCK_SESSIONS.map((s) => [s.speaker.name, s.speaker])).values(),
    ).map((sp) => ({
      id: `sp-${sp.name}`,
      title: sp.name,
      subtitle: sp.title,
      icon: User,
      to: "/candidate/sessions",
      group: "Speakers",
    }));
    return [...pages, ...companies, ...jobs, ...sessions, ...speakers];
  }, [role]);

  const go = (item: PaletteItem) => {
    pushRecent(item.title);
    setOpen(false);
    navigate({ to: item.to, params: item.params } as never);
  };

  const groups = ["Pages", "Companies", "Open positions", "Sessions", "Speakers"];

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput
        placeholder="Search companies, jobs, sessions, speakers…"
        value={query}
        onValueChange={setQuery}
        autoFocus
      />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        {!query && recent.length > 0 && (
          <CommandGroup heading="Recent searches">
            {recent.map((r) => (
              <CommandItem key={r} value={r} onSelect={() => setQuery(r)}>
                <Clock className="h-4 w-4" />
                <span>{r}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {groups.map((g) => {
          const inGroup = items.filter((i) => i.group === g);
          if (!inGroup.length) return null;
          return (
            <CommandGroup key={g} heading={g}>
              {inGroup.slice(0, 8).map((item) => {
                const Icon = item.icon;
                return (
                  <CommandItem
                    key={item.id}
                    value={`${item.title} ${item.subtitle}`}
                    onSelect={() => go(item)}
                  >
                    <Icon className="h-4 w-4 text-usam-primary" />
                    <div className="flex flex-1 flex-col">
                      <span className="text-sm">{item.title}</span>
                      <span className="text-xs text-muted-foreground">
                        {item.subtitle}
                      </span>
                    </div>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          );
        })}
      </CommandList>
    </CommandDialog>
  );
}
