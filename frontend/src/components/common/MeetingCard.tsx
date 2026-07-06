import { useState } from "react";
import { Calendar, Clock, Star } from "lucide-react";
import type { Meeting, Recruiter, Company } from "@/types";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamBadge, type UsamBadgeVariant } from "@/components/usam/UsamBadge";
import { UsamButton } from "@/components/usam/UsamButton";
import { cn } from "@/lib/utils";

interface MeetingCardProps {
  meeting: Meeting;
  company?: Pick<Company, "id" | "name" | "logoUrl">;
  recruiter?: Pick<Recruiter, "id" | "name" | "title">;
  onCancel?: () => void;
  onRate?: (rating: 1 | 2 | 3 | 4 | 5, note?: string) => void;
  onViewRoles?: () => void;
}

const STATUS_VARIANT: Record<Meeting["status"], UsamBadgeVariant> = {
  requested: "warning",
  confirmed: "accent",
  completed: "success",
  cancelled: "error",
  "no-show": "neutral",
};

const isUrl = (s?: string) => !!s && /^https?:/i.test(s);

function StarRating({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: 1 | 2 | 3 | 4 | 5) => void;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n as 1 | 2 | 3 | 4 | 5)}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
        >
          <Star
            size={18}
            className={cn(
              "transition-colors",
              n <= value
                ? "fill-usam-gold text-usam-gold"
                : "text-usam-neutral",
            )}
          />
        </button>
      ))}
    </div>
  );
}

export function MeetingCard({
  meeting,
  company,
  recruiter,
  onCancel,
  onRate,
  onViewRoles,
}: MeetingCardProps) {
  const date = new Date(meeting.slot);
  const [rating, setRating] = useState<number>(meeting.rating ?? 0);
  const [note, setNote] = useState(meeting.ratingComment ?? "");

  const upcoming =
    meeting.status === "confirmed" || meeting.status === "requested";

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-usam-border bg-white p-5 shadow-usam-sm">
      <header className="flex items-start gap-3">
        <UsamAvatar
          name={company?.name ?? "Company"}
          src={isUrl(company?.logoUrl) ? company?.logoUrl : undefined}
          size="md"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-foreground">
            {company?.name}
          </p>
          {recruiter && (
            <p className="text-xs text-muted-foreground">
              {recruiter.name} · {recruiter.title}
            </p>
          )}
        </div>
        <UsamBadge variant={STATUS_VARIANT[meeting.status]} className="capitalize">
          {meeting.status}
        </UsamBadge>
      </header>

      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Calendar size={12} /> {date.toLocaleDateString()}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock size={12} />{" "}
          {date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
        </span>
        <span>{meeting.durationMinutes} min</span>
      </div>

      {upcoming && (
        <>
          <button
            type="button"
            onClick={onViewRoles}
            className="text-left text-xs font-medium text-usam-primary hover:underline"
          >
            View their open positions before this meeting →
          </button>
          {onCancel && (
            <div className="flex justify-end">
              <UsamButton variant="ghost" size="sm" onClick={onCancel}>
                Cancel meeting
              </UsamButton>
            </div>
          )}
        </>
      )}

      {meeting.status === "completed" && onRate && (
        <div className="rounded-lg bg-usam-bg-card p-3">
          <p className="mb-2 text-xs font-medium text-foreground">
            Rate this meeting
          </p>
          <StarRating
            value={rating}
            onChange={(v) => {
              setRating(v);
              onRate(v, note);
            }}
          />
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note"
            className="mt-2 w-full rounded-md border border-usam-border bg-white p-2 text-xs outline-none focus:border-usam-primary"
            rows={2}
          />
        </div>
      )}
    </article>
  );
}
