import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { CAMPAIGN_TYPES } from "@/config/campaign-types";
import { Can } from "@/components/auth/permissions-provider";
import { EmptyState } from "@/components/feedback/empty-state";
import { CampaignStatusBadge } from "@/components/status/status-badges";
import { StatusStackedBar } from "@/components/status/status-stacked-bar";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { CampaignListItem } from "@/lib/data/campaigns";
import { formatRelative } from "@/lib/utils/format";

export function RecentCampaignsCard({ campaigns }: { campaigns: CampaignListItem[] }) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Recent campaigns</CardTitle>
          <CardDescription>Latest edits and how their matches split.</CardDescription>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link href="/campaigns">
            All campaigns <ArrowRight />
          </Link>
        </Button>
      </CardHeader>
      {campaigns.length === 0 ? (
        <EmptyState
          message="No campaigns yet."
          action={
            <Can permission="campaigns.manage">
              <Button asChild variant="primary" size="sm">
                <Link href="/campaigns/new">New campaign</Link>
              </Button>
            </Can>
          }
        />
      ) : (
        <ul className="divide-y divide-border border-t border-border">
          {campaigns.map((campaign) => (
            <li key={campaign.id}>
              <Link
                href={`/campaigns/${campaign.id}/results`}
                className="grid grid-cols-1 items-center gap-3 px-5 py-3.5 transition-colors duration-150 hover:bg-surface-muted sm:grid-cols-[minmax(0,1fr)_14rem] sm:gap-6"
              >
                <div className="min-w-0">
                  <div className="flex min-w-0 items-center gap-2">
                    <p className="min-w-0 truncate text-sm font-medium text-ink">{campaign.name}</p>
                    <span className="shrink-0">
                      <CampaignStatusBadge status={campaign.status} />
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-ink-muted">
                    {CAMPAIGN_TYPES[campaign.type].label} · {campaign.ownerName} · updated{" "}
                    {formatRelative(campaign.lastRunAt ?? campaign.createdAt)}
                  </p>
                </div>
                <div>
                  <StatusStackedBar counts={campaign.counts} />
                  <p className="mt-1.5 flex justify-between text-xs text-ink-muted tabular-nums">
                    <span>
                      <span className="font-medium text-strong">{campaign.counts.strong}</span> strong
                    </span>
                    <span>
                      <span className="font-medium text-possible">{campaign.counts.possible}</span> possible
                    </span>
                    <span>{campaign.counts.ncq.toLocaleString("en-US")} NCQ</span>
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
