"use client";

import { CircleAlert, Info } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import type { SyncRun } from "@/lib/types";
import { formatDateTime, formatDuration, formatNumber } from "@/lib/utils/format";
import { SyncStatusBadge, triggerLabel } from "./sync-badges";

const COUNTS: { key: keyof SyncRun; label: string; hint: string }[] = [
  { key: "fetched", label: "Rows from Zoho", hint: "Rows in the report (one per owner)" },
  { key: "created", label: "New", hint: "Rows added to the database" },
  { key: "updated", label: "Updated", hint: "Rows whose values changed" },
  { key: "unchanged", label: "Unchanged", hint: "Skipped, nothing to write" },
  { key: "deleted", label: "Deleted", hint: "Removed from the database because they're no longer in the Zoho report" },
  { key: "duplicates", label: "Duplicates", hint: "Identical rows in the report, counted once" },
  { key: "invalidValues", label: "Unreadable values", hint: "Values that didn't fit their column type" },
];

/** Details of one run, opened from the runs table. */
export function SyncRunSheet({ run, onClose }: { run: SyncRun | null; onClose: () => void }) {
  // Keep showing the last run while the sheet animates closed.
  const [shown, setShown] = useState(run);
  if (run && run !== shown) setShown(run);
  const current = run ?? shown;
  const preview = current?.mode === "dry_run";

  return (
    <Sheet open={run !== null} onOpenChange={(open) => (open ? null : onClose())}>
      {current ? (
        <SheetContent
          title={preview ? "Preview run" : "Zoho sync run"}
          description={`${triggerLabel(current)} · ${formatDateTime(current.startedAt)}`}
          headerMeta={<SyncStatusBadge run={current} />}
        >
          <div className="flex flex-col gap-5">
            {current.status === "failed" && current.error ? (
              <p className="flex gap-2 rounded-md bg-danger-soft px-3 py-2.5 text-sm text-danger">
                <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                {current.error}
              </p>
            ) : null}
            {current.status === "running" ? <p className="rounded-md bg-accent-soft px-3 py-2.5 text-sm text-ink">{current.phase ?? "Starting"}…</p> : null}
            {preview ? (
              <p className="flex gap-2 rounded-md bg-surface-sunken px-3 py-2.5 text-xs text-ink-muted">
                <Info aria-hidden className="size-4 shrink-0" />
                A preview only counts what a sync would change. Nothing was written to the database.
              </p>
            ) : null}
            <dl className="grid grid-cols-2 gap-3">
              {COUNTS.map(({ key, label, hint }) => (
                <div key={key} className="rounded-lg border border-border p-3" title={hint}>
                  <dt className="text-xs text-ink-muted">
                    {preview && (key === "created" || key === "updated" || key === "deleted") ? `Would be ${label.toLowerCase()}` : label}
                  </dt>
                  <dd className="mt-0.5 text-lg font-semibold text-ink tabular-nums">
                    {formatNumber(Number((preview && key === "deleted" ? current.missingFromSource : current[key]) ?? 0))}
                  </dd>
                </div>
              ))}
            </dl>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-ink-muted">Started</dt>
                <dd className="text-ink">{formatDateTime(current.startedAt)}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Finished</dt>
                <dd className="text-ink">{current.finishedAt ? formatDateTime(current.finishedAt) : "Still running"}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Duration</dt>
                <dd className="text-ink">{current.durationMs !== null ? formatDuration(current.durationMs) : "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Run ID</dt>
                <dd className="font-mono text-xs break-all text-ink">{current.id}</dd>
              </div>
            </dl>
          </div>
        </SheetContent>
      ) : null}
    </Sheet>
  );
}
