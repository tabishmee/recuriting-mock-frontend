import type { CampaignStatus } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { realNow } from "@/lib/utils/clock";
import { formatDateTime, formatRelative } from "@/lib/utils/format";

type SendingStateProps = { campaignStatus: CampaignStatus; paused: boolean; nextSendAt: string | null; sender: string | null };

/** One line on whether email is going out now, and if not, why. */
export function SendingState({ campaignStatus, paused, nextSendAt, sender }: SendingStateProps) {
  const waiting = campaignStatus !== "active";
  const [tone, title, detail] = waiting
    ? campaignStatus === "completed"
      ? (["muted", "Finished", "The campaign is completed, so nothing more is sent."] as const)
      : (["warn", "Waiting", `The campaign is ${campaignStatus === "draft" ? "still a draft" : "paused"}. Scheduled emails go out once it's active.`] as const)
    : paused
      ? (["warn", "Paused", "Scheduled emails wait until you resume."] as const)
      : (["ok", "Sending", nextSendAt ? (new Date(nextSendAt) <= realNow() ? "Next email any moment" : `Next email ${formatRelative(nextSendAt)}`) : "Nothing scheduled"] as const);

  return (
    <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted">
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium",
          tone === "ok" && "bg-accent-soft text-accent",
          tone === "warn" && "bg-possible-soft text-possible",
          tone === "muted" && "bg-surface-sunken text-ink-muted",
        )}
      >
        <span aria-hidden className={cn("size-1.5 rounded-full bg-current", tone === "ok" && "animate-pulse")} />
        {title}
      </span>
      <span title={nextSendAt && !waiting && !paused ? formatDateTime(nextSendAt) : undefined}>{detail}</span>
      {sender ? <span className="text-ink-subtle">· from {sender}</span> : null}
    </p>
  );
}
