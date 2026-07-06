import { useMemo } from "react";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { MOCK_CANDIDATES } from "@/data/candidates";
import { Chip } from "./Chip";
import type { MatchBreakdown } from "@/types";

interface Props {
  breakdown: MatchBreakdown;
  jobTitle?: string;
}

export function MatchBreakdownPanel({ breakdown, jobTitle }: Props) {
  const profile = useCandidateStore((s) => s.profile);
  const matched = breakdown.skillsOverlap.matched;
  const missing = breakdown.skillsOverlap.missing;

  const skillsScore = Math.round(
    (matched.length / Math.max(1, matched.length + missing.length)) * 100,
  );

  const industry = breakdown.reasons.some((r) => /industry|matches your preference/i.test(r))
    ? 80
    : 40;
  const location = breakdown.reasons.some((r) => /work style|remote|location/i.test(r))
    ? 75
    : 50;
  const seniority = 70;

  const dims = [
    { name: "Skills match", score: skillsScore },
    { name: "Industry alignment", score: industry },
    { name: "Location fit", score: location },
    { name: "Career goals", score: breakdown.goalsAlignment },
    { name: "Seniority fit", score: seniority },
  ];

  const similar = useMemo(() => {
    const mySkills = new Set(profile.skills.map((s) => s.toLowerCase()));
    return MOCK_CANDIDATES
      .filter((c) => c.id !== profile.id)
      .map((c) => ({
        overlap: c.skills.filter((s) => mySkills.has(s.toLowerCase())).length,
        major: c.major,
        university: c.university,
        graduationYear: c.graduationYear,
      }))
      .filter((c) => c.overlap >= 2)
      .sort((a, b) => b.overlap - a.overlap)
      .slice(0, 3);
  }, [profile]);

  return (
    <div className="mt-4 space-y-5 border-t border-usam-border pt-4">
      <div className="space-y-2">
        {dims.map((d) => {
          const color =
            d.score >= 80
              ? "var(--usam-primary)"
              : d.score >= 60
                ? "var(--usam-primary-glow)"
                : "var(--usam-neutral)";
          return (
            <div key={d.name}>
              <div className="flex items-center justify-between text-xs">
                <span className="text-foreground">{d.name}</span>
                <span className="font-medium text-muted-foreground">{d.score}%</span>
              </div>
              <svg width="100%" height="6" className="mt-1 overflow-visible">
                <rect x="0" y="0" width="100%" height="6" rx="3" fill="var(--usam-light)" />
                <rect
                  x="0"
                  y="0"
                  width={`${Math.min(100, d.score)}%`}
                  height="6"
                  rx="3"
                  fill={color}
                  style={{ transition: "width 600ms cubic-bezier(.2,.8,.2,1)" }}
                />
              </svg>
            </div>
          );
        })}
      </div>

      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Your matching skills
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {matched.length === 0 ? (
            <span className="text-xs text-muted-foreground">No overlap yet.</span>
          ) : (
            matched.map((s) => (
              <span
                key={s}
                className="rounded-full bg-usam-success/10 px-2.5 py-0.5 text-xs font-medium text-usam-success"
              >
                {s}
              </span>
            ))
          )}
        </div>
      </div>

      {missing.length > 0 && (
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Skills to develop for this role
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {missing.map((s) => (
              <Chip key={s} label={s} />
            ))}
          </div>
        </div>
      )}

      {similar.length > 0 && (
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Similar profiles at this fair also matched{jobTitle ? ` ${jobTitle}` : ""}
          </div>
          <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
            {similar.map((s, i) => (
              <li key={i} className="rounded-md bg-muted/40 px-3 py-1.5">
                {s.major} student · {s.university} · class of {s.graduationYear}
                <span className="ml-2 text-usam-primary">({s.overlap} shared skills)</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
