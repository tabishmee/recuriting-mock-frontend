"use client";

import { CircleAlert, Eye, Info, RefreshCw, ShieldCheck, Trash2, TriangleAlert, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { CHART_COLORS } from "@/config/chart-colors";
import { SegmentedBar } from "@/components/campaigns/insights/segmented-bar";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import type { SyncRun } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { formatDateTime, formatDuration, formatNumber } from "@/lib/utils/format";
import { CopyButton } from "./copy-button";
import { SyncStatusBadge, triggerLabel } from "./sync-badges";

const UNCHANGED = "var(--border-strong)";

/** A share that never rounds a real amount down to nothing. */
function share(value: number, total: number) {
  if (!value || !total) return "0%";
  const percent = (value / total) * 100;
  return percent < 1 ? "<1%" : `${Math.round(percent)}%`;
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="mb-2.5 text-[11px] font-semibold tracking-wider text-ink-subtle uppercase">{children}</h3>;
}

type StatTileProps = { icon: LucideIcon; tone: "neutral" | "good" | "warning"; label: string; value: number; hint: string };

const TILE_TONE = { neutral: "bg-surface-sunken text-ink-muted", good: "bg-strong-soft text-strong", warning: "bg-possible-soft text-possible" };

function StatTile({ icon: Icon, tone, label, value, hint }: StatTileProps) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4">
      <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-lg", TILE_TONE[tone])}>
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <dt className="text-xs text-ink-muted">{label}</dt>
        <dd className="text-xl leading-7 font-semibold text-ink tabular-nums">{formatNumber(value)}</dd>
        <p className="mt-0.5 text-xs leading-4 text-ink-subtle">{hint}</p>
      </div>
    </div>
  );
}

/** Start and finish joined by a line, with the time taken between them. */
function Timeline({ run }: { run: SyncRun }) {
  const end =
    run.status === "running"
      ? { dot: "bg-accent animate-pulse", label: "In progress", value: `${run.phase ?? "Starting"}…` }
      : { dot: run.status === "failed" ? "bg-danger" : "bg-strong", label: run.status === "failed" ? "Failed" : "Finished", value: run.finishedAt ? formatDateTime(run.finishedAt) : "—" };
  return (
    <ol className="rounded-xl border border-border bg-surface px-4 py-3.5">
      <li className="flex items-center gap-3">
        <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-border-strong" />
        <span className="w-20 shrink-0 text-xs text-ink-muted">Started</span>
        <span className="text-sm text-ink">{formatDateTime(run.startedAt)}</span>
      </li>
      <li aria-hidden={run.durationMs === null} className="flex items-center gap-3">
        <span className="flex w-2.5 shrink-0 justify-center">
          <span className="h-7 w-px bg-border-strong" />
        </span>
        {run.durationMs !== null ? <span className="text-xs text-ink-muted">took {formatDuration(run.durationMs)}</span> : null}
      </li>
      <li className="flex items-center gap-3">
        <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", end.dot)} />
        <span className="w-20 shrink-0 text-xs text-ink-muted">{end.label}</span>
        <span className="text-sm text-ink">{end.value}</span>
      </li>
    </ol>
  );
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
    { label: "Unchanged", hint: "Same as before, nothing to write", value: current.unchanged, color: UNCHANGED },
    { label: "Duplicates", hint: "Repeated rows in the report, counted once", value: current.duplicates, color: CHART_COLORS.possible },
  ];
  const sorted = breakdown.reduce((sum, part) => sum + part.value, 0);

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

          <section className="rounded-xl border border-border bg-surface-muted p-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-ink-muted">Rows read from Zoho</p>
                <p className="mt-1 text-4xl leading-none font-semibold tracking-tight text-ink tabular-nums">{formatNumber(current.fetched)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-ink-muted">{preview ? "Changes it would make" : "Changes written"}</p>
                <p className="mt-1 text-lg leading-none font-semibold text-ink tabular-nums">{formatNumber(changes)}</p>
              </div>
            </div>
            <div className="mt-5">
              <SegmentedBar label="What happened to the rows from Zoho" segments={breakdown} />
            </div>
            <dl className="mt-3 divide-y divide-border">
              {breakdown.map((part) => (
                <div key={part.label} className="flex items-center gap-3 py-2.5 last:pb-0">
                  <span aria-hidden className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: part.color }} />
                  <dt className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-ink">{part.label}</span>
                    <span className="block truncate text-xs text-ink-muted">{part.hint}</span>
                  </dt>
                  <dd className="flex items-baseline gap-2 tabular-nums">
                    <span className="text-sm font-semibold text-ink">{formatNumber(part.value)}</span>
                    <span className="w-9 text-right text-xs text-ink-muted">{share(part.value, sorted)}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <SectionTitle>Clean-up and data quality</SectionTitle>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <StatTile
                icon={Trash2}
                tone="neutral"
                label={preview ? "Would be removed" : "Removed"}
                value={removed}
                hint="In the database but no longer in the Zoho report"
              />
              <StatTile
                icon={current.invalidValues ? TriangleAlert : ShieldCheck}
                tone={current.invalidValues ? "warning" : "good"}
                label="Unreadable values"
                value={current.invalidValues}
                hint={current.invalidValues ? "Didn't fit their column type and were left blank" : "Every value fit its column"}
              />
            </dl>
          </section>

          <section>
            <SectionTitle>Timeline</SectionTitle>
            <Timeline run={current} />
          </section>

          <section>
            <SectionTitle>Details</SectionTitle>
            <dl className="divide-y divide-border rounded-xl border border-border bg-surface px-4 text-sm">
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">Started by</dt>
                <dd className="text-ink">{triggerLabel(current)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">Type</dt>
                <dd className="text-ink">{preview ? "Preview (nothing written)" : "Full sync"}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-1.5">
                <dt className="shrink-0 text-ink-muted">Run ID</dt>
                <dd className="flex min-w-0 items-center gap-1">
                  <span className="truncate font-mono text-xs text-ink">{current.id}</span>
                  <CopyButton value={current.id} label="Copy run ID" />
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
