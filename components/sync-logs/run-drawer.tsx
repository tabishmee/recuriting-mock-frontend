"use client";

import { AlertTriangle, XCircle } from "lucide-react";
import Link from "next/link";
import { RUN_TYPES } from "@/config/constants";
import { RunStatusBadge } from "@/components/status/status-badges";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import type { Run } from "@/lib/types";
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

/** Drawer with a run's totals and its record-level errors. */
export function RunDrawer({ run, onClose }: { run: Run | null; onClose: () => void }) {
  return (
    <Sheet open={Boolean(run)} onOpenChange={(open) => !open && onClose()}>
      {run ? (
        <SheetContent
          title={`${RUN_TYPES[run.type]} run`}
          description={`${formatDateTime(run.startedAt)} · ${formatDuration(run.durationMs)} · by ${run.triggeredBy}`}
          headerMeta={<RunStatusBadge status={run.status} />}
        >
          <div className="grid grid-cols-3 gap-2">
            <Stat label="Processed" value={formatNumber(run.processed)} />
            <Stat label="Added" value={formatNumber(run.added)} />
            <Stat label="Updated" value={formatNumber(run.updated)} />
            <Stat label="Flagged" value={formatNumber(run.flagged)} />
            <Stat label="Errors" value={formatNumber(run.errors)} />
            <Stat label="Duration" value={formatDuration(run.durationMs)} />
          </div>
          <h3 className="mt-6 mb-2 text-sm font-semibold text-ink">
            Record-level issues <span className="font-normal text-ink-muted">({run.recordErrors.length})</span>
          </h3>
          {run.recordErrors.length === 0 ? (
            <p className="text-sm text-ink-muted">Every record was processed cleanly.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {run.recordErrors.map((error, index) => {
                const Icon = error.severity === "error" ? XCircle : AlertTriangle;
                return (
                  <li key={`${error.profileId}-${index}`} className="rounded-lg border border-border p-3">
                    <p className={cn("flex items-start gap-2 text-sm", error.severity === "error" ? "text-danger" : "text-possible")}>
                      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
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
        </SheetContent>
      ) : null}
    </Sheet>
  );
}
