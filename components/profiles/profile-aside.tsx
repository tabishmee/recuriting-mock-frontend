import { AlertTriangle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { DATA_ISSUES } from "@/config/constants";
import { MatchStatusBadge } from "@/components/status/status-badges";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProfileCampaignMembership } from "@/lib/data/profiles";
import type { DataIssue } from "@/lib/types";

export function DataQualityCard({ issues }: { issues: DataIssue[] }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div>
          <CardTitle>Data-quality flags</CardTitle>
          <CardDescription>Values are stored as synced and flagged for cleanup.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        {issues.length ? (
          <ul className="space-y-2">
            {issues.map((issue) => (
              <li key={issue} className="flex items-center gap-2 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
                <AlertTriangle aria-hidden className="size-4 shrink-0" />
                {DATA_ISSUES[issue]}
              </li>
            ))}
          </ul>
        ) : (
          <p className="flex items-center gap-2 text-sm text-strong">
            <CheckCircle2 aria-hidden className="size-4" /> No data issues on this profile.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function ProfileCampaignsCard({ memberships }: { memberships: ProfileCampaignMembership[] }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div>
          <CardTitle>Campaigns</CardTitle>
          <CardDescription>Campaigns where this profile currently qualifies.</CardDescription>
        </div>
      </CardHeader>
      {memberships.length ? (
        <ul className="divide-y divide-border border-t border-border">
          {memberships.map((membership) => (
            <li key={membership.campaignId}>
              <Link
                href={`/campaigns/${membership.campaignId}/results`}
                className="flex flex-col gap-1.5 px-5 py-3 transition-colors duration-150 hover:bg-surface-muted"
              >
                <span className="text-sm font-medium text-ink">{membership.campaignName}</span>
                <MatchStatusBadge status={membership.status} needsReview={membership.needsReview} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <CardContent>
          <p className="text-sm text-ink-muted">Not a match in any campaign right now.</p>
        </CardContent>
      )}
    </Card>
  );
}
