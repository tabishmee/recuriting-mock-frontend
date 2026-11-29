import { Pencil } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CAMPAIGN_TYPES } from "@/config/campaign-types";
import { PageHeader } from "@/components/layout/page-header";
import { SuspenseRouteTabs } from "@/components/layout/suspense-route-tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CampaignStatusBadge } from "@/components/status/status-badges";
import { getCurrentUser } from "@/lib/auth/current-user";
import { can } from "@/lib/auth/permissions";
import { getCampaign, getCampaignOwnerName } from "@/lib/data/campaigns";
import { getCampaignSummary } from "@/lib/data/campaign-results";
import { formatDate, formatRelative } from "@/lib/utils/format";
import { CampaignStatusMenu } from "./campaign-status-menu";
import { DeleteCampaignButton } from "./delete-campaign-button";
import { RunMatchingButton } from "./run-matching-button";

/** Campaign title, metadata, primary actions and the tab bar. */
export async function CampaignHeader({ campaignId }: { campaignId: string }) {
  const [campaign, summary, user] = await Promise.all([getCampaign(campaignId), getCampaignSummary(campaignId), getCurrentUser()]);
  if (!campaign || !summary) notFound();
  const ownerName = await getCampaignOwnerName(campaign.ownerId);
  const canManage = can(user.role, "campaigns.manage");
  const base = `/campaigns/${campaign.id}`;

  return (
    <>
      <PageHeader
        title={campaign.name}
        description={campaign.description || CAMPAIGN_TYPES[campaign.type].description}
        meta={
          <>
            {canManage ? <CampaignStatusMenu campaignId={campaign.id} status={campaign.status} /> : <CampaignStatusBadge status={campaign.status} />}
            <Badge tone="outline">{CAMPAIGN_TYPES[campaign.type].label}</Badge>
            {campaign.strongThreshold !== null ? (
              <Badge tone="accent" title="Custom Strong Match threshold for this campaign">
                Strong ≥ {campaign.strongThreshold}%
              </Badge>
            ) : null}
            <span className="text-xs text-ink-muted">
              {ownerName} · {formatDate(campaign.startDate)} – {formatDate(campaign.endDate)} · target{" "}
              {campaign.targetCount.toLocaleString("en-US")} · last run {formatRelative(campaign.lastRunAt)}
            </span>
          </>
        }
        actions={
          canManage ? (
            <>
              <DeleteCampaignButton campaign={{ id: campaign.id, name: campaign.name, status: campaign.status }} />
              <Button asChild variant="secondary">
                <Link href={`${base}/edit`}>
                  <Pencil /> Edit
                </Link>
              </Button>
              <RunMatchingButton campaignId={campaign.id} />
            </>
          ) : undefined
        }
      />
      <SuspenseRouteTabs
        label="Campaign sections"
        tabs={[
          { label: "Results", href: `${base}/results` },
          { label: "Profiles", href: `${base}/profiles`, count: summary.strong + summary.possible },
          { label: "Email", href: `${base}/email` },
          { label: "Criteria", href: `${base}/criteria` },
          { label: "Content", href: `${base}/content` },
          { label: "Logs", href: `${base}/logs` },
        ]}
      />
    </>
  );
}
