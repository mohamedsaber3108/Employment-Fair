import { Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface FilterPanelProps {
  filters: Array<{ key: string; label: string; active?: boolean; onToggle: () => void }>;
  onClear?: () => void;
}

export function FilterPanel({ filters, onClear }: FilterPanelProps) {
  const activeCount = filters.filter((f) => f.active).length;
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-card border border-border bg-card p-3">
      <div className="flex items-center gap-1 pr-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <Filter className="h-3.5 w-3.5" /> Filters
      </div>
      {filters.map((f) => (
        <button
          key={f.key}
          onClick={f.onToggle}
          className={
            "rounded-full border px-3 py-1 text-xs font-medium transition-colors " +
            (f.active
              ? "border-usam-primary bg-usam-primary text-white"
              : "border-border bg-background text-foreground hover:border-usam-primary/40")
          }
        >
          {f.label}
        </button>
      ))}
      {activeCount > 0 && (
        <div className="ml-auto flex items-center gap-2">
          <Badge variant="outline">{activeCount} active</Badge>
          {onClear && (
            <Button variant="ghost" size="sm" onClick={onClear}>
              Clear
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
