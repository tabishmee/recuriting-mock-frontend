"use client";

import { AlertTriangle, CircleAlert, GitCompareArrows, ListChecks, RefreshCw, ShieldCheck, TriangleAlert, UserMinus, XCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CHART_COLORS } from "@/config/chart-colors";
import { MATCH_STATUSES, RUN_TYPES } from "@/config/constants";
import { RunStatusBadge } from "@/components/status/status-badges";
import { DetailList, DetailRow, QUIET_FILL, RunBreakdown, RunIdRow, RunTimeline, SectionTitle, StatTile } from "@/components/sync/run-sheet-parts";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import type { MatchingRunStats, RunDetail } from "@/lib/data/runs";
import { cn } from "@/lib/utils/cn";
import { formatDateTime, formatDuration, formatNumber } from "@/lib/utils/format";

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-surface-muted px-3 py-2">
      <p className="text-xs text-ink-muted">{label}</p>
      <p className="text-sm font-semibold text-ink tabular-nums">{value}</p>
    </div>
  );
}

/** Where every checked profile landed, and what needs a look. */
function MatchingResults({ run, stats }: { run: RunDetail; stats: MatchingRunStats }) {
  // Every profile checked ends up with exactly one of these.
  const outcome = [
    { label: MATCH_STATUSES.strong, hint: "Passes Required and reaches the Strong Match threshold", value: stats.strong, color: CHART_COLORS.strong },
    { label: MATCH_STATUSES.possible, hint: "Passes Required but is under the threshold or missing data", value: stats.possible, color: CHART_COLORS.possible },
    { label: MATCH_STATUSES.ncq, hint: "Fails Required, has no usable email, or was excluded", value: stats.ncq, color: QUIET_FILL },
  ];
  return (
    <>
      <RunBreakdown
        total={{ label: "Profiles checked", value: run.processed }}
        aside={{ label: "In the pool", value: stats.strong + stats.possible }}
        barLabel="Where the checked profiles landed"
        parts={outcome}
      />
      <section>
        <SectionTitle>Required criteria and review</SectionTitle>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <StatTile
            icon={ListChecks}
            tone="neutral"
            label="Met every Required criterion"
            value={stats.requiredPass}
            hint="Counted whether or not the profile has a usable email"
            className="sm:col-span-2"
          />
          <StatTile
            icon={stats.review ? TriangleAlert : ShieldCheck}
            tone={stats.review ? "warning" : "good"}
            label="Needs review"
            value={stats.review}
            hint={stats.review ? "A Required value is missing in the data" : "No profile is missing a Required value"}
          />
          <StatTile
            icon={UserMinus}
            tone="neutral"
            label="Excluded"
            value={stats.excluded}
            hint="Already being recruited in another campaign"
          />
        </dl>
      </section>
    </>
  );
}

/** Drawer with a run's totals; matching runs show where the profiles landed. */
export function RunDrawer({ run, onClose }: { run: RunDetail | null; onClose: () => void }) {
  // Keep showing the last run while the sheet animates closed.
  const [shown, setShown] = useState(run);
  if (run && run !== shown) setShown(run);
  const current = run ?? shown;
  if (!current) return null;

  const stats = current.matching;
  const failed = current.status === "failed";
  const Icon = current.type === "sync" ? RefreshCw : GitCompareArrows;
  const finishedAt = new Date(new Date(current.startedAt).getTime() + current.durationMs).toISOString();

  return (
    <Sheet open={run !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        icon={
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
            <Icon className="size-5" />
          </span>
        }
        title={`${RUN_TYPES[current.type]} run`}
        description={`Started by ${current.triggeredBy} · ${formatDateTime(current.startedAt)}`}
        headerMeta={<RunStatusBadge status={current.status} />}
      >
        <div className="flex flex-col gap-6">
          {failed && stats?.error ? (
            <p className="flex gap-2 rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
              <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
              {stats.error}
            </p>
          ) : null}

          {stats ? (
            <MatchingResults run={current} stats={stats} />
          ) : (
            <div className="grid grid-cols-3 gap-2">
              <Stat label="Processed" value={formatNumber(current.processed)} />
              <Stat label="Added" value={formatNumber(current.added)} />
              <Stat label="Updated" value={formatNumber(current.updated)} />
              <Stat label="Flagged" value={formatNumber(current.flagged)} />
              <Stat label="Errors" value={formatNumber(current.errors)} />
              <Stat label="Duration" value={formatDuration(current.durationMs)} />
            </div>
          )}

          {/* Matching runs have no record-level errors, so the section only shows when there is something in it. */}
          {!stats || current.recordErrors.length ? (
            <section>
              <SectionTitle>Record-level issues ({current.recordErrors.length})</SectionTitle>
              {current.recordErrors.length === 0 ? (
                <p className="text-sm text-ink-muted">Every record was processed cleanly.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {current.recordErrors.map((error, index) => {
                    const ErrorIcon = error.severity === "error" ? XCircle : AlertTriangle;
                    return (
                      <li key={`${error.profileId}-${index}`} className="rounded-lg border border-border p-3">
                        <p className={cn("flex items-start gap-2 text-sm", error.severity === "error" ? "text-danger" : "text-possible")}>
                          <ErrorIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
                          <span className="text-ink">{error.message}</span>
                        </p>
                        <p className="mt-1 pl-6 text-xs text-ink-muted">
                          {error.field} ·{" "}
                          {error.profileId ? (
                            <Link href={`/profiles/${error.profileId}`} className="text-accent hover:underline">
                              {error.profileName} ({error.profileId})
                            </Link>
                          ) : (
                            error.profileName
                          )}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          ) : null}

          <section>
            <SectionTitle>Timeline</SectionTitle>
            <RunTimeline
              startedAt={current.startedAt}
              durationMs={current.durationMs}
              end={{ dot: failed ? "bg-danger" : "bg-strong", label: failed ? "Failed" : "Finished", value: formatDateTime(finishedAt) }}
            />
          </section>

          <section>
            <SectionTitle>Details</SectionTitle>
            <DetailList>
              {current.campaignName ? <DetailRow label="Campaign">{current.campaignName}</DetailRow> : null}
              <DetailRow label="Started by">{current.triggeredBy}</DetailRow>
              <DetailRow label="Type">{current.type === "sync" ? "Zoho sync" : "Matching run"}</DetailRow>
              <RunIdRow id={current.id} />
            </DetailList>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
