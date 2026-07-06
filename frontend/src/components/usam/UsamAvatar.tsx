import { cn } from "@/lib/utils";

type Size = "xs" | "sm" | "md" | "lg" | "xl";

interface UsamAvatarProps {
  src?: string;
  name: string;
  size?: Size;
  showOnline?: boolean;
  onlineStatus?: "online" | "away" | "offline";
  className?: string;
}

const SIZE_PX: Record<Size, number> = { xs: 24, sm: 32, md: 40, lg: 56, xl: 80 };
const DOT_PX: Record<Size, number> = { xs: 6, sm: 8, md: 10, lg: 12, xl: 14 };

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

const STATUS_COLOR = {
  online: "bg-usam-success",
  away: "bg-usam-warning",
  offline: "bg-usam-neutral",
} as const;

export function UsamAvatar({
  src,
  name,
  size = "md",
  showOnline,
  onlineStatus = "online",
  className,
}: UsamAvatarProps) {
  const px = SIZE_PX[size];
  const dot = DOT_PX[size];
  return (
    <span
      className={cn("relative inline-block shrink-0", className)}
      style={{ width: px, height: px }}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          width={px}
          height={px}
          className="h-full w-full rounded-full object-cover ring-1 ring-usam-border"
        />
      ) : (
        <span
          className="flex h-full w-full items-center justify-center rounded-full bg-usam-primary font-display text-xs font-semibold uppercase text-white"
          style={{ fontSize: Math.max(10, px * 0.4) }}
        >
          {initials(name)}
        </span>
      )}
      {showOnline && (
        <span
          className={cn(
            "absolute bottom-0 right-0 rounded-full ring-2 ring-white",
            STATUS_COLOR[onlineStatus],
          )}
          style={{ width: dot, height: dot }}
        />
      )}
    </span>
  );
}
