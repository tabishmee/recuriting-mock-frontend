import Link from "next/link";
import { RUN_STATUSES } from "@/config/constants";
import { getLatestSync } from "@/lib/data/runs";
import { cn } from "@/lib/utils/cn";
import { formatDateTime, formatRelative } from "@/lib/utils/format";
import type { RunStatus } from "@/lib/types";

const DOT_TONE: Record<RunStatus, string> = {
  succeeded: "bg-strong",
  partial: "bg-possible",
  failed: "bg-danger",
};

export async function LastSyncIndicator() {
  const sync = await getLatestSync();
  if (!sync) return <span className="text-xs text-ink-muted">No sync yet</span>;

  return (
    <Link
      href="/sync-logs"
      title={`${RUN_STATUSES[sync.status]} · ${formatDateTime(sync.startedAt)}`}
      className="flex items-center gap-2 rounded-md px-1.5 py-1 text-xs text-ink-muted transition-colors hover:text-ink"
    >
      <span className="relative flex size-2">
        <span className={cn("absolute inset-0 animate-ping rounded-full opacity-40", DOT_TONE[sync.status])} />
        <span className={cn("relative size-2 rounded-full", DOT_TONE[sync.status])} />
      </span>
      <span>
        Last sync <span className="font-medium text-ink tabular-nums">{formatRelative(sync.startedAt)}</span>
      </span>
      <span className="sr-only">, {RUN_STATUSES[sync.status]}</span>
    </Link>
  );
}
