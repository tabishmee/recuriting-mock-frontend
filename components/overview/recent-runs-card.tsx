import { ArrowRight, GitCompareArrows, RefreshCw } from "lucide-react";
import Link from "next/link";
import { RunStatusBadge } from "@/components/status/status-badges";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { RunListItem } from "@/lib/data/runs";
import { formatDuration, formatNumber, formatRelative } from "@/lib/utils/format";

export function RecentRunsCard({ runs }: { runs: RunListItem[] }) {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div>
          <CardTitle>Latest runs</CardTitle>
          <CardDescription>Last 5 sync and matching runs.</CardDescription>
        </div>
      </CardHeader>
      <ul className="flex-1 divide-y divide-border border-t border-border">
        {runs.map((run) => {
          const Icon = run.type === "sync" ? RefreshCw : GitCompareArrows;
          return (
            <li key={run.id}>
              <Link
                href={run.campaignId ? `/campaigns/${run.campaignId}/logs?run=${run.id}` : `/sync-logs?run=${run.id}`}
                className="flex items-center gap-3 px-5 py-3 transition-colors duration-150 hover:bg-surface-muted"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-sunken text-ink-muted">
                  <Icon aria-hidden className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-ink">
                      {run.type === "sync" ? "Zoho sync" : "Matching run"}
                    </p>
                    <RunStatusBadge status={run.status} compact />
                  </div>
                  <p className="mt-0.5 truncate text-xs text-ink-muted tabular-nums">
                    {formatRelative(run.startedAt)} ·{" "}
                    {run.type === "sync"
                      ? `${formatDuration(run.durationMs)} · ${formatNumber(run.updated)} updated`
                      : (run.campaignName ?? formatDuration(run.durationMs))}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="border-t border-border px-5 py-3">
        <Button asChild variant="link" size="sm">
          <Link href="/sync-logs">
            Open Sync & Logs <ArrowRight />
          </Link>
        </Button>
      </div>
    </Card>
  );
}
