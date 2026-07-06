import { Bookmark, BookmarkCheck, CalendarPlus, Eye } from "lucide-react";
import type { CandidateProfile } from "@/types";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { Chip } from "@/components/usam/Chip";
import { MatchScoreRing } from "@/components/usam/MatchScoreRing";
import { UsamButton } from "@/components/usam/UsamButton";

interface CandidateCardProps {
  candidate: CandidateProfile;
  matchScore?: number;
  shortlisted?: boolean;
  onView?: () => void;
  onToggleShortlist?: () => void;
  onInvite?: () => void;
}

export function CandidateCard({
  candidate,
  matchScore,
  shortlisted,
  onView,
  onToggleShortlist,
  onInvite,
}: CandidateCardProps) {
  const topSkills = candidate.skills.slice(0, 3);
  return (
    <article className="flex gap-4 rounded-2xl border border-usam-border bg-white p-5 shadow-usam-sm transition-shadow hover:shadow-usam-md">
      <UsamAvatar name={candidate.name} src={candidate.avatarUrl} size="md" />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">
              {candidate.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {candidate.major} · {candidate.university} · Class of{" "}
              {candidate.graduationYear}
            </p>
          </div>
          {typeof matchScore === "number" && (
            <MatchScoreRing score={matchScore} size="sm" />
          )}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {topSkills.map((s) => (
            <Chip key={s} label={s} />
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <UsamButton size="sm" variant="secondary" leftIcon={Eye} onClick={onView}>
            View Profile
          </UsamButton>
          <UsamButton size="sm" leftIcon={CalendarPlus} onClick={onInvite}>
            Invite
          </UsamButton>
          <button
            type="button"
            onClick={onToggleShortlist}
            aria-label={shortlisted ? "Remove from shortlist" : "Add to shortlist"}
            className="ml-auto rounded-full p-1.5 text-usam-text-muted hover:bg-usam-light hover:text-usam-primary"
          >
            {shortlisted ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
          </button>
        </div>
      </div>
    </article>
  );
}
