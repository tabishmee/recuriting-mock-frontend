import { AlertCircle, UserPen } from "lucide-react";
import Link from "next/link";
import { DataIssueChips } from "@/components/status/data-issue-chips";
import { InOtherCampaignBadge, NeedsReviewBadge } from "@/components/status/status-badges";
import type { CampaignResultRow } from "@/lib/data/campaign-results";
import { cn } from "@/lib/utils/cn";

/** Compact profile card for the results board. */
export function ResultCard({ row, campaignId }: { row: CampaignResultRow; campaignId: string }) {
  const requiredOk = row.requiredMet === row.requiredTotal;
  const excluded = row.excludedBy.length > 0 && !row.override;
  return (
    <div className="flex flex-col gap-2">
      <div className="min-w-0">
        <Link
          href={`/campaigns/${campaignId}/profiles/${row.profileId}`}
          className="block truncate text-sm font-medium text-ink hover:text-accent hover:underline"
        >
          {row.company}
        </Link>
        <p className="truncate text-xs text-ink-muted">
          {row.state ?? "No state"} ·{" "}
          {row.hasUsableEmail ? (
            row.email
          ) : (
            <span className="inline-flex items-center gap-1 text-danger">
              <AlertCircle aria-hidden className="size-3" /> no usable email
            </span>
          )}
        </p>
      </div>
      <dl className="flex items-center gap-3 text-xs tabular-nums">
        <div>
          <dt className="sr-only">Required met</dt>
          <dd className={cn("font-medium", requiredOk ? "text-strong" : "text-ink-muted")}>
            {row.requiredMet}/{row.requiredTotal} <span className="font-normal text-ink-muted">required</span>
          </dd>
        </div>
        {row.preferredTotal ? (
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">Preferred</dt>
            <dd className="flex items-center gap-1.5">
              <span aria-hidden className="h-1 w-10 overflow-hidden rounded-full bg-surface-sunken">
                <span className="block h-full rounded-full bg-accent" style={{ width: `${row.preferredPct}%` }} />
              </span>
              <span className="font-medium text-ink">{row.preferredPct}%</span>
              <span className="text-ink-muted">preferred</span>
            </dd>
          </div>
        ) : null}
      </dl>
      {row.flags.length || row.needsReview || row.override || excluded ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {row.needsReview ? <NeedsReviewBadge /> : null}
          {excluded ? <InOtherCampaignBadge campaigns={row.excludedBy} /> : null}
          {row.flags.length ? <DataIssueChips issues={row.flags} /> : null}
          {row.override ? (
            <span
              className="inline-flex items-center gap-1 text-[11px] text-ink-muted"
              title={`Set manually by ${row.override.by}`}
            >
              <UserPen aria-hidden className="size-3" /> set by {row.override.by.split(" ")[0]}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
