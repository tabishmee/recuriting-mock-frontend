import { CheckCircle2, Eye, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import type { SyncRun } from "@/lib/types";

const STATUS = {
  running: { tone: "accent", label: "Running", icon: null },
  succeeded: { tone: "strong", label: "Succeeded", icon: CheckCircle2 },
  failed: { tone: "danger", label: "Failed", icon: XCircle },
} as const;

export function SyncStatusBadge({ run, showMode = true }: { run: Pick<SyncRun, "status" | "mode">; showMode?: boolean }) {
  const { tone, label, icon: Icon } = STATUS[run.status];
  return (
    <span className="inline-flex items-center gap-1.5">
      <Badge tone={tone}>
        {Icon ? <Icon aria-hidden /> : <Spinner className="size-3" />} {label}
      </Badge>
      {showMode && run.mode === "dry_run" ? (
        <Badge tone="outline" title="Preview: nothing was written">
          <Eye aria-hidden /> Preview
        </Badge>
      ) : null}
    </span>
  );
}

export function triggerLabel(run: Pick<SyncRun, "trigger" | "triggeredBy">): string {
  if (run.trigger === "schedule") return "Scheduled";
  if (run.trigger === "cli") return "Command line";
  return run.triggeredBy ? `Started by ${run.triggeredBy}` : "Started manually";
}
