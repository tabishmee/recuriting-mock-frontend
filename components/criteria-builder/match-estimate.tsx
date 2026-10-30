"use client";

import { Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { StatusStackedBar } from "@/components/status/status-stacked-bar";
import type { CriteriaGroup } from "@/lib/types";
import { formatNumber } from "@/lib/utils/format";
import { useMatchEstimate } from "./use-match-estimate";

function Metric({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="rounded-lg bg-surface-muted px-3 py-2.5">
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="mt-0.5 text-lg font-semibold text-ink tabular-nums">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="inline-block"
          >
            {formatNumber(value)}
          </motion.span>
        </AnimatePresence>
      </dd>
      {hint ? <p className="text-[11px] text-ink-muted">{hint}</p> : null}
    </div>
  );
}

/** Live "matching profiles" estimate for the criteria being edited. */
export function MatchEstimate({ criteria, threshold }: { criteria: CriteriaGroup; threshold: number }) {
  const { summary, pending, valid } = useMatchEstimate(criteria, threshold);

  return (
    <div aria-live="polite" aria-busy={pending}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink">Matching profiles</h3>
        {pending ? <Loader2 aria-label="Updating estimate" className="size-4 animate-spin text-ink-muted" /> : null}
      </div>
      {!valid || !summary ? (
        <p className="text-sm text-ink-muted">
          {valid ? "Calculating…" : "Complete every rule to see how many profiles match."}
        </p>
      ) : (
        <div className="space-y-3">
          <dl className="grid grid-cols-2 gap-2">
            <Metric label="Meet all Required" value={summary.requiredPass} />
            <Metric label="Strong Match" value={summary.strong} hint={`${threshold}%+ of Preferred met`} />
            <Metric label="Possible Match" value={summary.possible} />
            <Metric label="Needs review" value={summary.review} />
          </dl>
          <StatusStackedBar counts={summary} showLegend />
          <p className="text-xs text-ink-muted">
            Estimated across {formatNumber(summary.total)} synced profiles. Profiles without a usable email are
            counted as Not Currently Qualified.
          </p>
        </div>
      )}
    </div>
  );
}
