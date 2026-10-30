"use client";

import { LayoutGrid, List } from "lucide-react";
import { useState } from "react";
import { useUrlState } from "@/components/data-table/use-url-state";
import { cn } from "@/lib/utils/cn";

export type ViewMode = "table" | "board";

const VIEWS: { id: ViewMode; label: string; icon: typeof List }[] = [
  { id: "table", label: "Table", icon: List },
  { id: "board", label: "Board", icon: LayoutGrid },
];

/** Table / Board switch stored in the URL as `?view=`. */
export function ViewToggle({ value }: { value: ViewMode }) {
  const { setParams } = useUrlState();
  const [clicked, setClicked] = useState<{ view: ViewMode; from: ViewMode } | null>(null);
  const shown = clicked && clicked.from === value ? clicked.view : value;
  return (
    <div role="group" aria-label="View" className="inline-flex rounded-lg border border-border bg-surface-sunken p-0.5">
      {VIEWS.map((view) => {
        const Icon = view.icon;
        const active = view.id === shown;
        return (
          <button
            key={view.id}
            type="button"
            aria-pressed={active}
            onClick={() => {
              setClicked({ view: view.id, from: value });
              setParams({ view: view.id === "table" ? null : view.id }, { resetPage: false });
            }}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors duration-150",
              active ? "bg-surface text-ink shadow-card" : "text-ink-muted hover:text-ink",
            )}
          >
            <Icon aria-hidden className="size-3.5" />
            {view.label}
          </button>
        );
      })}
    </div>
  );
}
