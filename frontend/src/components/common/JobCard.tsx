import { Bookmark, BookmarkCheck, Calendar, MapPin, Users } from "lucide-react";
import { motion } from "framer-motion";
import type { Company, Job } from "@/types";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { UsamButton } from "@/components/usam/UsamButton";
import { Chip } from "@/components/usam/Chip";
import { MatchScoreRing } from "@/components/usam/MatchScoreRing";

interface JobCardProps {
  job: Job;
  company?: Pick<Company, "id" | "name" | "industry" | "logoUrl">;
  matchScore?: number;
  saved?: boolean;
  onToggleSave?: () => void;
  onApply?: () => void;
  deadline?: string;
}

const isUrl = (s?: string) => !!s && /^https?:/i.test(s);

export function JobCard({
  job,
  company,
  matchScore,
  saved,
  onToggleSave,
  onApply,
  deadline,
}: JobCardProps) {
  const visibleSkills = job.requiredSkills.slice(0, 3);
  const overflow = job.requiredSkills.length - visibleSkills.length;
  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="group relative flex flex-col gap-4 rounded-2xl border border-usam-border bg-white p-5 shadow-usam-sm transition-shadow hover:shadow-usam-lg"
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <UsamAvatar
            name={company?.name ?? "Company"}
            src={isUrl(company?.logoUrl) ? company?.logoUrl : undefined}
            size="md"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {company?.name}
            </p>
            {company?.industry && (
              <Chip label={company.industry} className="mt-1" />
            )}
          </div>
        </div>
        <div className="flex items-start gap-2">
          {typeof matchScore === "number" && (
            <MatchScoreRing score={matchScore} size="sm" />
          )}
          <button
            type="button"
            onClick={onToggleSave}
            aria-label={saved ? "Unsave job" : "Save job"}
            className="rounded-full p-1.5 text-usam-text-muted hover:bg-usam-light hover:text-usam-primary"
          >
            {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
          </button>
        </div>
      </header>

      <div>
        <h3 className="font-display text-base font-medium text-foreground">
          {job.title}
        </h3>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <UsamBadge variant="accent">{job.type}</UsamBadge>
          <UsamBadge variant="outline">{job.experienceLevel}</UsamBadge>
          <span className="inline-flex items-center gap-1">
            <MapPin size={12} /> {job.location}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {visibleSkills.map((s) => (
          <Chip key={s} label={s} />
        ))}
        {overflow > 0 && <Chip label={`+${overflow} more`} />}
      </div>

      <footer className="mt-auto flex items-center justify-between border-t border-usam-border pt-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          {deadline && (
            <span className="inline-flex items-center gap-1">
              <Calendar size={12} /> {deadline}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Users size={12} /> {job.applicationsCount}
          </span>
        </div>
        <UsamButton size="sm" onClick={onApply}>
          Apply
        </UsamButton>
      </footer>
    </motion.article>
  );
}
