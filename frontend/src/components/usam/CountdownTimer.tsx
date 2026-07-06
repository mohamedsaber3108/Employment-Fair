import { useEffect, useState } from "react";

interface Props {
  target: string | Date;
  size?: "sm" | "md" | "lg";
  variant?: "light" | "dark";
}

function diff(target: Date) {
  const ms = Math.max(0, target.getTime() - Date.now());
  const d = Math.floor(ms / 86_400_000);
  const h = Math.floor((ms % 86_400_000) / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  return { d, h, m, s, ms };
}

export function CountdownTimer({ target, size = "md", variant = "dark" }: Props) {
  const dt = typeof target === "string" ? new Date(target) : target;
  const [t, setT] = useState(() => diff(dt));
  useEffect(() => {
    const id = setInterval(() => setT(diff(dt)), 1000);
    return () => clearInterval(id);
  }, [dt]);

  const valueSize = size === "lg" ? "text-5xl md:text-7xl" : size === "md" ? "text-3xl md:text-4xl" : "text-xl";
  const labelClass = size === "lg" ? "text-xs uppercase tracking-widest" : "text-[10px] uppercase tracking-wider";
  const surface = variant === "dark"
    ? "bg-white/5 text-white"
    : "bg-card text-foreground border border-border";

  return (
    <div className="flex items-center gap-2 md:gap-3">
      {([
        ["Days", t.d],
        ["Hours", t.h],
        ["Minutes", t.m],
        ["Seconds", t.s],
      ] as const).map(([label, value]) => (
        <div key={label} className={`min-w-[68px] rounded-2xl px-3 py-3 text-center ${surface}`}>
          <div className={`font-display font-semibold tabular-nums ${valueSize}`}>
            {String(value).padStart(2, "0")}
          </div>
          <div className={`mt-1 ${labelClass} opacity-70`}>{label}</div>
        </div>
      ))}
    </div>
  );
}
