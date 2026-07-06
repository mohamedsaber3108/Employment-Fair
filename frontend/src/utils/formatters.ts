import { format, formatDistanceToNow, isPast, isToday } from "date-fns";

export const fmtDate = (iso: string) => format(new Date(iso), "MMM d, yyyy");
export const fmtTime = (iso: string) => format(new Date(iso), "h:mm a");
export const fmtDateTime = (iso: string) =>
  format(new Date(iso), "MMM d · h:mm a");
export const fmtRelative = (iso: string) =>
  formatDistanceToNow(new Date(iso), { addSuffix: true });

export const fmtNumber = (n: number) => new Intl.NumberFormat("en-US").format(n);
export const fmtCompact = (n: number) =>
  new Intl.NumberFormat("en-US", { notation: "compact" }).format(n);

export const fmtPercent = (n: number) => `${Math.round(n)}%`;

export const eventTimeLabel = (iso: string) => {
  if (isPast(new Date(iso))) return fmtRelative(iso);
  if (isToday(new Date(iso))) return `Today · ${fmtTime(iso)}`;
  return fmtDateTime(iso);
};

export const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
