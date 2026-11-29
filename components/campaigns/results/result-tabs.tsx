"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { useSharedUrlState } from "@/components/data-table/url-state-context";
import type { ResultTab } from "@/lib/data/campaign-results";
import type { MatchSummary } from "@/lib/matching/types";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";

// "All" is everyone the campaign matched (Strong + Possible), not every synced profile.
export const RESULT_TABS: { id: ResultTab; label: string; count: (summary: MatchSummary) => number }[] = [
  { id: "all", label: "All matched", count: (summary) => summary.strong + summary.possible },
  { id: "strong", label: "Strong", count: (summary) => summary.strong },
  { id: "possible", label: "Possible", count: (summary) => summary.possible },
  { id: "review", label: "Needs review", count: (summary) => summary.review },
  { id: "ncq", label: "Not qualified", count: (summary) => summary.ncq },
];

/** Status filter tabs with live counts. Stored in the URL as `?tab=`. */
export function ResultTabs({ active, summary }: { active: ResultTab; summary: MatchSummary }) {
  const { setParams } = useSharedUrlState();
  const [clicked, setClicked] = useState<{ tab: ResultTab; from: ResultTab } | null>(null);
  const shown = clicked && clicked.from === active ? clicked.tab : active;
  return (
    <div role="tablist" aria-label="Filter results by status" className="scrollbar-none flex max-w-full overflow-x-auto rounded-lg border border-border bg-surface-sunken p-0.5">
      {RESULT_TABS.map((tab) => {
        const selected = tab.id === shown;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => {
              setClicked({ tab: tab.id, from: active });
              setParams({ tab: tab.id === "all" ? null : tab.id, sort: null });
            }}
            className={cn(
              "relative flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium whitespace-nowrap transition-colors duration-150 2xl:px-3",
              selected ? "text-ink" : "text-ink-muted hover:text-ink",
            )}
          >
            {selected ? (
              <motion.span
                layoutId="result-tab"
                transition={{ type: "spring", bounce: 0.15, duration: 0.35 }}
                className="absolute inset-0 rounded-md bg-surface shadow-card"
              />
            ) : null}
            <span className="relative">{tab.label}</span>
            <span className="relative text-ink-muted tabular-nums">{formatNumber(tab.count(summary))}</span>
          </button>
        );
      })}
    </div>
  );
}
