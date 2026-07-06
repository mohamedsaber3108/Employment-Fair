import { Clock, MapPin, PlayCircle } from "lucide-react";
import type { Session } from "@/types";
import type { Speaker } from "@/data/speakers";
import { UsamAvatar } from "@/components/usam/UsamAvatar";
import { UsamBadge } from "@/components/usam/UsamBadge";
import { UsamButton } from "@/components/usam/UsamButton";
import { cn } from "@/lib/utils";

interface SessionCardProps {
  session: Session;
  speakers?: Speaker[];
  onRegister?: () => void;
  onJoinLive?: () => void;
  onWatchRecording?: () => void;
  onJoinWaitlist?: () => void;
}

const TYPE_ACCENT: Record<Session["type"], string> = {
  keynote: "bg-usam-gold",
  panel: "bg-usam-primary",
  workshop: "bg-usam-primary-glow",
  fireside: "bg-usam-accent-soft",
};

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function SessionCard({
  session,
  speakers = [],
  onRegister,
  onJoinLive,
  onWatchRecording,
  onJoinWaitlist,
}: SessionCardProps) {
  const visibleSpeakers = speakers.slice(0, 3);
  const overflow = speakers.length - visibleSpeakers.length;
  const fillPct = Math.min(100, (session.registered / session.capacity) * 100);
  const remaining = session.capacity - session.registered;
  const isFull = remaining <= 0;
  const almostFull = !isFull && remaining <= 5;

  return (
    <article className="relative flex gap-4 overflow-hidden rounded-2xl border border-usam-border bg-white p-5 shadow-usam-sm">
      <span
        className={cn("absolute left-0 top-0 h-full w-1.5", TYPE_ACCENT[session.type])}
        aria-hidden
      />
      <div className="flex-1 pl-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <UsamBadge variant="outline" className="mb-2 capitalize">
              {session.type}
            </UsamBadge>
            <h3 className="font-display text-base font-medium text-foreground">
              {session.title}
            </h3>
          </div>
          {session.status === "live" && <UsamBadge variant="live">Live Now</UsamBadge>}
        </div>

        {visibleSpeakers.length > 0 && (
          <div className="mt-3 flex items-center gap-1">
            {visibleSpeakers.map((sp, i) => (
              <UsamAvatar
                key={sp.id}
                name={sp.name}
                src={sp.avatarUrl}
                size="sm"
                className={cn("ring-2 ring-white", i > 0 && "-ml-2")}
              />
            ))}
            {overflow > 0 && (
              <span className="-ml-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-usam-light text-[11px] font-medium text-usam-text-primary ring-2 ring-white">
                +{overflow}
              </span>
            )}
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock size={12} /> {formatTime(session.startAt)} – {formatTime(session.endAt)}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin size={12} /> {session.room}
          </span>
        </div>

        <div className="mt-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-usam-light">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                isFull ? "bg-usam-error" : "bg-usam-primary",
              )}
              style={{ width: `${fillPct}%` }}
            />
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {session.registered}/{session.capacity} registered
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          {session.status === "live" ? (
            <UsamButton size="sm" leftIcon={PlayCircle} onClick={onJoinLive}>
              Join
            </UsamButton>
          ) : session.status === "ended" ? (
            session.recordingUrl ? (
              <UsamButton variant="secondary" size="sm" onClick={onWatchRecording}>
                Watch Recording
              </UsamButton>
            ) : (
              <UsamBadge variant="neutral">Ended</UsamBadge>
            )
          ) : isFull ? (
            <UsamButton variant="secondary" size="sm" onClick={onJoinWaitlist}>
              Join Waitlist
            </UsamButton>
          ) : almostFull ? (
            <>
              <UsamBadge variant="warning">{remaining} seats left</UsamBadge>
              <UsamButton size="sm" onClick={onRegister}>
                Register
              </UsamButton>
            </>
          ) : (
            <UsamButton size="sm" onClick={onRegister}>
              Register
            </UsamButton>
          )}
        </div>
      </div>
    </article>
  );
}
