import { useEffect, useState, useMemo } from "react";
import { Trophy } from "lucide-react";
import { useCandidateStore } from "@/stores/useCandidateStore";
import { MOCK_CANDIDATES } from "@/data/candidates";
import { cn } from "@/lib/utils";

interface Row {
  id: string;
  name: string;
  points: number;
  isMe: boolean;
}

function anonymize(name: string) {
  const [first, ...rest] = name.split(" ");
  const last = rest[rest.length - 1];
  return last ? `${first} ${last[0]}.` : first;
}

function buildBoard(myId: string, myPoints: number, myName: string, jitter: number): Row[] {
  const rows: Row[] = MOCK_CANDIDATES.filter((c) => c.id !== myId).map((c) => ({
    id: c.id,
    name: anonymize(c.name),
    // sprinkle deterministic-ish jitter so order shifts on refresh
    points: Math.max(
      0,
      Math.round(c.usamPoints + (Math.sin(jitter + c.id.length) * 12)),
    ),
    isMe: false,
  }));
  rows.push({ id: myId, name: `${anonymize(myName)} (you)`, points: myPoints, isMe: true });
  rows.sort((a, b) => b.points - a.points);
  return rows;
}

export function Leaderboard({ className }: { className?: string }) {
  const myId = useCandidateStore((s) => s.profile.id);
  const myName = useCandidateStore((s) => s.profile.name);
  const myPoints = useCandidateStore((s) => s.profile.usamPoints);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => setTick((n) => n + 1), 60_000);
    return () => window.clearInterval(t);
  }, []);

  const board = useMemo(
    () => buildBoard(myId, myPoints, myName, tick),
    [myId, myPoints, myName, tick],
  );

  const top10 = board.slice(0, 10);
  const myIndex = board.findIndex((r) => r.isMe);
  const myRank = myIndex + 1;
  const inTop10 = myIndex < 10;
  const target = inTop10 ? null : board[19]?.points ?? board[board.length - 1].points;
  const delta = target != null ? Math.max(0, target - myPoints + 1) : 0;

  return (
    <aside
      className={cn(
        "rounded-2xl border border-border bg-card p-5 shadow-sm",
        className,
      )}
    >
      <header className="mb-3 flex items-center gap-2">
        <Trophy className="h-4 w-4 text-usam-gold" />
        <h3 className="text-sm font-semibold tracking-wide text-foreground">
          Most active today
        </h3>
      </header>
      <ol className="space-y-1.5">
        {top10.map((r, i) => (
          <li
            key={r.id}
            className={cn(
              "flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs",
              r.isMe
                ? "bg-usam-primary/15 font-semibold text-usam-primary ring-1 ring-usam-primary/30"
                : "text-foreground",
            )}
          >
            <span className="flex items-center gap-2.5">
              <span
                className={cn(
                  "inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px]",
                  i === 0
                    ? "bg-usam-gold text-usam-primary"
                    : i < 3
                    ? "bg-usam-gold/30 text-usam-primary"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {i + 1}
              </span>
              {r.name}
            </span>
            <span className="tabular-nums">{r.points}</span>
          </li>
        ))}
        {!inTop10 && (
          <li className="mt-2 flex items-center justify-between rounded-md bg-usam-primary/15 px-2.5 py-1.5 text-xs font-semibold text-usam-primary ring-1 ring-usam-primary/30">
            <span>#{myRank} — {anonymize(myName)} (you)</span>
            <span className="tabular-nums">{myPoints}</span>
          </li>
        )}
      </ol>
      {!inTop10 && delta > 0 && (
        <p className="mt-3 text-[11px] text-muted-foreground">
          Earn {delta} more points to reach the top 20.
        </p>
      )}
    </aside>
  );
}
