import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import type { EmailRun } from "@/lib/data/email";

const TABS: Record<string, string> = { all: "All matched", strong: "Strong matches", possible: "Possible matches", review: "Needs review" };

/** Who a send went to, in a few words. */
export function runTargetLabel(run: Pick<EmailRun, "target">) {
  if (!run.target) return "Email send";
  return run.target.mode === "tab" ? (TABS[run.target.tab] ?? "Matched profiles") : "Selected profiles";
}

const STATUS: Record<EmailRun["status"], { label: string; tone: BadgeTone; icon: typeof Clock }> = {
  queued: { label: "Waiting", tone: "neutral", icon: Clock },
  running: { label: "Preparing", tone: "accent", icon: Loader2 },
  done: { label: "Sent", tone: "strong", icon: CheckCircle2 },
  failed: { label: "Failed", tone: "danger", icon: XCircle },
};

export function EmailRunStatusBadge({ status }: { status: EmailRun["status"] }) {
  const { label, tone, icon: Icon } = STATUS[status];
  return (
    <Badge tone={tone}>
      <Icon aria-hidden className={status === "running" ? "animate-spin" : undefined} /> {label}
    </Badge>
  );
}

/** A whole-number share of the recipients, or nothing when there are none. */
export const shareOf = (value: number, total: number) => (total > 0 ? `${Math.round((value / total) * 100)}%` : null);
