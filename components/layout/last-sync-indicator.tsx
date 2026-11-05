import Link from "next/link";
import { connection } from "next/server";
import { getSyncSummary } from "@/lib/data/sync";
import { realNow } from "@/lib/utils/clock";
import { cn } from "@/lib/utils/cn";
import { formatDateTime, formatRelative } from "@/lib/utils/format";

const DOT_TONE = { running: "bg-accent", succeeded: "bg-strong", failed: "bg-danger" } as const;

/** Live Zoho sync state for the top bar; hidden when the API can't be reached. */
export async function LastSyncIndicator() {
  await connection();
  const summary = await getSyncSummary();
  if (!summary) return null;
  const run = summary.running ?? summary.lastRun;
  if (!run) return <span className="text-xs text-ink-muted">No sync yet</span>;

  const running = run.status === "running";
  return (
    <Link
      href="/sync-logs"
      title={running ? run.phase ?? "Sync running" : `${run.status === "failed" ? "Failed" : "Succeeded"} · ${formatDateTime(run.startedAt)}`}
      className="flex items-center gap-2 rounded-md px-1.5 py-1 text-xs text-ink-muted transition-colors hover:text-ink"
    >
      <span className="relative flex size-2">
        <span className={cn("absolute inset-0 animate-ping rounded-full opacity-40", DOT_TONE[run.status])} />
        <span className={cn("relative size-2 rounded-full", DOT_TONE[run.status])} />
      </span>
      {running ? (
        <span className="font-medium text-ink">Syncing…</span>
      ) : (
        <span>
          Last sync <span className="font-medium text-ink tabular-nums">{formatRelative(run.finishedAt ?? run.startedAt, realNow())}</span>
        </span>
      )}
      {run.status === "failed" ? <span className="sr-only">, failed</span> : null}
    </Link>
  );
}
