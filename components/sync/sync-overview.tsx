import { CheckCircle2, CircleAlert, History, Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import type { SyncStatus } from "@/lib/types";
import { realNow } from "@/lib/utils/clock";
import { cn } from "@/lib/utils/cn";
import { formatDateTime, formatDuration, formatNumber, formatRelative } from "@/lib/utils/format";
import { ScheduleCard } from "./schedule-card";
import { triggerLabel } from "./sync-badges";

function OverviewCard({ title, icon, tone, children }: { title: string; icon: ReactNode; tone: string; children: ReactNode }) {
  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex items-center gap-2.5">
        <span className={cn("grid size-8 place-items-center rounded-lg", tone)}>{icon}</span>
        <p className="text-sm font-medium text-ink-muted">{title}</p>
      </div>
      {children}
    </Card>
  );
}

function CurrentStatus({ status }: { status: SyncStatus }) {
  const now = realNow();
  const { running, lastRun } = status;
  if (running) {
    return (
      <OverviewCard title="Right now" tone="bg-accent-soft text-accent" icon={<Loader2 aria-hidden className="size-4 animate-spin" />}>
        <div aria-live="polite">
          <p className="text-lg font-semibold tracking-tight text-ink">{running.mode === "dry_run" ? "Preview running" : "Sync running"}</p>
          <p className="text-sm text-ink">{running.phase ?? "Starting"}…</p>
          <p className="mt-1 text-xs text-ink-muted">
            Started {formatRelative(running.startedAt, now)} · {triggerLabel(running)}
          </p>
        </div>
      </OverviewCard>
    );
  }
  const failed = lastRun?.status === "failed";
  return (
    <OverviewCard
      title="Right now"
      tone={failed ? "bg-danger-soft text-danger" : "bg-strong-soft text-strong"}
      icon={failed ? <CircleAlert aria-hidden className="size-4" /> : <CheckCircle2 aria-hidden className="size-4" />}
    >
      <p className="text-lg font-semibold tracking-tight text-ink">Idle</p>
      <p className="text-xs text-ink-muted">
        {lastRun
          ? `Last run ${failed ? "failed" : "finished"} ${formatRelative(lastRun.finishedAt ?? lastRun.startedAt, now)}${failed && lastRun.error ? `: ${lastRun.error}` : ""}`
          : "No sync has run yet"}
      </p>
    </OverviewCard>
  );
}

function LastSuccess({ status }: { status: SyncStatus }) {
  const run = status.lastSuccess;
  return (
    <OverviewCard title="Last successful sync" tone="bg-surface-sunken text-ink-muted" icon={<History aria-hidden className="size-4" />}>
      {run ? (
        <>
          <div>
            <p className="text-lg font-semibold tracking-tight text-ink">{formatRelative(run.finishedAt ?? run.startedAt, realNow())}</p>
            <p className="text-xs text-ink-muted">
              {formatDateTime(run.startedAt)} · {formatDuration(run.durationMs ?? 0)} · {triggerLabel(run)}
            </p>
          </div>
          <dl className="mt-auto grid grid-cols-4 gap-2 text-xs">
            {[
              ["New", run.created],
              ["Updated", run.updated],
              ["Deleted", run.deleted],
              ["Unchanged", run.unchanged],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0 rounded-md bg-surface-muted px-2 py-1.5">
                <dt className="truncate text-ink-muted">{label}</dt>
                <dd className="font-semibold text-ink tabular-nums">{formatNumber(Number(value))}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <p className="text-sm text-ink-muted">No successful sync yet.</p>
      )}
    </OverviewCard>
  );
}

type SyncOverviewProps = { status: SyncStatus; canEditSchedule: boolean; lockedReason?: string };

export function SyncOverview({ status, canEditSchedule, lockedReason }: SyncOverviewProps) {
  return (
    <div className="stagger-children mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
      <CurrentStatus status={status} />
      <LastSuccess status={status} />
      <ScheduleCard schedule={status.schedule} canEdit={canEditSchedule} lockedReason={lockedReason} />
    </div>
  );
}
