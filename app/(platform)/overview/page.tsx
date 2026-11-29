import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Can } from "@/components/auth/permissions-provider";
import { PageHeader } from "@/components/layout/page-header";
import { DataIssuesCard } from "@/components/overview/data-issues-card";
import { OverviewStats } from "@/components/overview/overview-stats";
import { RecentCampaignsCard } from "@/components/overview/recent-campaigns-card";
import { RecentRunsCard } from "@/components/overview/recent-runs-card";
import { SyncVolumeCard } from "@/components/overview/sync-volume-card";
import { Button } from "@/components/ui/button";
import { countActiveCampaigns, getRecentCampaigns } from "@/lib/data/campaigns";
import { getProfileStats } from "@/lib/data/profiles";
import { getLatestSync, getRecentRuns, getSyncHistory } from "@/lib/data/runs";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage() {
  const [stats, activeCampaigns, latestSync, campaigns, runs, syncs] = await Promise.all([
    getProfileStats(),
    countActiveCampaigns(),
    getLatestSync(),
    getRecentCampaigns(5),
    getRecentRuns(5),
    getSyncHistory(12),
  ]);

  return (
    <>
      <PageHeader
        title="Overview"
        description="Profile data health, active campaigns and the latest sync at a glance."
        actions={
          <Can permission="campaigns.manage">
            <Button asChild variant="primary">
              <Link href="/campaigns/new">
                <Plus /> New campaign
              </Link>
            </Button>
          </Can>
        }
      />
      <div className="flex flex-col gap-6">
        <OverviewStats
          totalProfiles={stats.total}
          flaggedProfiles={stats.flagged}
          activeCampaigns={activeCampaigns}
          latestSync={latestSync}
        />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <RecentCampaignsCard campaigns={campaigns} />
          <RecentRunsCard runs={runs} />
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <SyncVolumeCard syncs={syncs} />
          <DataIssuesCard byIssue={stats.byIssue} />
        </div>
      </div>
    </>
  );
}
