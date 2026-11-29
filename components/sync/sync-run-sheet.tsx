"use client";

import { CircleAlert, Eye, Info, RefreshCw, ShieldCheck, Trash2, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { CHART_COLORS } from "@/config/chart-colors";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import type { SyncRun } from "@/lib/types";
import { formatDateTime } from "@/lib/utils/format";
import { DetailList, DetailRow, QUIET_FILL, RunBreakdown, RunIdRow, RunTimeline, SectionTitle, StatTile } from "./run-sheet-parts";
import { SyncStatusBadge, triggerLabel } from "./sync-badges";
import { SyncTableBreakdown } from "./sync-table-breakdown";

/** How the run ended, for the foot of the timeline. */
function timelineEnd(run: SyncRun) {
  if (run.status === "running") return { dot: "bg-accent animate-pulse", label: "In progress", value: `${run.phase ?? "Starting"}…` };
  const failed = run.status === "failed";
  return { dot: failed ? "bg-danger" : "bg-strong", label: failed ? "Failed" : "Finished", value: run.finishedAt ? formatDateTime(run.finishedAt) : "—" };
}

/** Details of one run, opened from the runs table. */
export function SyncRunSheet({ run, onClose }: { run: SyncRun | null; onClose: () => void }) {
  // Keep showing the last run while the sheet animates closed.
  const [shown, setShown] = useState(run);
  if (run && run !== shown) setShown(run);
  const current = run ?? shown;
  if (!current) return null;

  const preview = current.mode === "dry_run";
  const would = (label: string) => (preview ? `Would be ${label.toLowerCase()}` : label);
  // A preview deletes nothing; it reports what a sync would remove.
  const removed = preview ? current.missingFromSource : current.deleted;
  const changes = current.created + current.updated + removed;
  const Icon = preview ? Eye : RefreshCw;

  // Every row read from Zoho ends up in exactly one of these.
  const breakdown = [
    { label: would("New"), hint: "Added to the database", value: current.created, color: CHART_COLORS.strong },
    { label: would("Updated"), hint: "Values changed since the last sync", value: current.updated, color: CHART_COLORS.info },
    { label: "Unchanged", hint: "Same as before, nothing to write", value: current.unchanged, color: QUIET_FILL },
    { label: "Duplicates", hint: "Repeated rows in Zoho, counted once", value: current.duplicates, color: CHART_COLORS.possible },
  ];

  return (
    <Sheet open={run !== null} onOpenChange={(open) => (open ? null : onClose())}>
      <SheetContent
        icon={
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
            <Icon className="size-5" />
          </span>
        }
        title={preview ? "Preview run" : "Zoho sync run"}
        description={`${triggerLabel(current)} · ${formatDateTime(current.startedAt)}`}
        headerMeta={<SyncStatusBadge run={current} />}
      >
        <div className="flex flex-col gap-6">
          {current.status === "failed" && current.error ? (
            <p className="flex gap-2 rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
              <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
              {current.error}
            </p>
          ) : null}
          {preview ? (
            <p className="flex gap-2 rounded-lg bg-surface-sunken px-3 py-2.5 text-xs text-ink-muted">
              <Info aria-hidden className="size-4 shrink-0" />
              A preview only counts what a sync would change. Nothing was written to the database.
            </p>
          ) : null}

          <RunBreakdown
            total={{ label: "Rows read from Zoho", value: current.fetched }}
            aside={{ label: preview ? "Changes it would make" : "Changes written", value: changes }}
            barLabel="What happened to the rows from Zoho"
            parts={breakdown}
          />

          {current.details?.tables && Object.keys(current.details.tables).length ? (
            <section>
              <SectionTitle>By table</SectionTitle>
              <SyncTableBreakdown tables={current.details.tables} preview={preview} />
            </section>
          ) : null}

          <section>
            <SectionTitle>Clean-up and data quality</SectionTitle>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <StatTile
                icon={Trash2}
                tone={removed ? "danger" : "neutral"}
                label={preview ? "Would be removed" : "Removed"}
                value={removed}
                hint={
                  preview
                    ? "No longer in Zoho; a sync would delete them from the database"
                    : "No longer in Zoho, so deleted from the database"
                }
              />
              <StatTile
                icon={current.invalidValues ? TriangleAlert : ShieldCheck}
                tone={current.invalidValues ? "warning" : "good"}
                label="Flagged values"
                value={current.invalidValues}
                hint={current.invalidValues ? "Couldn't be cleaned; the Zoho text is kept and flagged on the profile" : "Every value fit its column"}
              />
            </dl>
          </section>

          <section>
            <SectionTitle>Timeline</SectionTitle>
            <RunTimeline startedAt={current.startedAt} durationMs={current.durationMs} end={timelineEnd(current)} />
          </section>

          <section>
            <SectionTitle>Details</SectionTitle>
            <DetailList>
              <DetailRow label="Started by">{triggerLabel(current)}</DetailRow>
              <DetailRow label="Type">{preview ? "Preview (nothing written)" : "Full sync"}</DetailRow>
              <RunIdRow id={current.id} />
            </DetailList>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
