"use client";

import { UserMinus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { StatusStackedBar } from "@/components/status/status-stacked-bar";
import { formatNumber } from "@/lib/utils/format";
import { useMatchEstimate, type EstimateSettings } from "./use-match-estimate";
import { Spinner } from "@/components/ui/spinner";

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

type MatchEstimateProps = {
  settings: EstimateSettings;
  /** Global Strong Match threshold, used when the campaign has no custom one. */
  defaultThreshold: number;
};

/** Live "matching profiles" estimate for the criteria and matching options being edited. */
export function MatchEstimate({ settings, defaultThreshold }: MatchEstimateProps) {
  const { summary, pending, valid } = useMatchEstimate(settings);
  const threshold = settings.strongThreshold ?? defaultThreshold;
  const excluding = settings.excludeRecruited.mode !== "off";

  return (
    <div aria-live="polite" aria-busy={pending}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink">Matching profiles</h3>
        {pending ? <Spinner label="Updating estimate" className="text-ink-muted" /> : null}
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
          {excluding ? (
            <p className="flex items-start gap-2 rounded-lg bg-possible-soft px-3 py-2 text-xs text-ink">
              <UserMinus aria-hidden className="mt-px size-3.5 shrink-0 text-possible" />
              <span>
                <span className="font-semibold tabular-nums">{formatNumber(summary.excluded)}</span> left out because
                they&apos;re already being recruited in another active campaign.
              </span>
            </p>
          ) : null}
          <p className="text-xs text-ink-muted">
            Estimated across {formatNumber(summary.total)} synced profiles. Profiles without a usable email are
            counted as Not Currently Qualified.
            {settings.includeMissingFields ? " Missing Preferred values count as met." : ""}
          </p>
        </div>
      )}
    </div>
  );
}
