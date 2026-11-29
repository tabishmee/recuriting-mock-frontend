import { AlertTriangle, Building2, Megaphone, RefreshCw } from "lucide-react";
import { RUN_STATUSES } from "@/config/constants";
import { StatCard } from "@/components/status/stat-card";
import { RunStatusBadge } from "@/components/status/status-badges";
import type { Run } from "@/lib/types";
import { formatDuration, formatNumber, formatPercent, formatRelative } from "@/lib/utils/format";

type OverviewStatsProps = {
  totalProfiles: number;
  flaggedProfiles: number;
  activeCampaigns: number;
  latestSync: Pick<Run, "startedAt" | "durationMs" | "status"> | null;
};

export function OverviewStats({ totalProfiles, flaggedProfiles, activeCampaigns, latestSync }: OverviewStatsProps) {
  return (
    <div className="stagger-children grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Total profiles"
        value={formatNumber(totalProfiles)}
        icon={Building2}
        tone="accent"
        hint="One per company, synced from 8 Zoho tables"
      />
      <StatCard
        label="Flagged for data issues"
        value={formatNumber(flaggedProfiles)}
        icon={AlertTriangle}
        tone="possible"
        hint={`${formatPercent(flaggedProfiles, totalProfiles)} of all profiles`}
      />
      <StatCard
        label="Active campaigns"
        value={formatNumber(activeCampaigns)}
        icon={Megaphone}
        hint="Matching against live data"
      />
      <StatCard
        label="Last sync"
        value={latestSync ? formatRelative(latestSync.startedAt) : "Never"}
        icon={RefreshCw}
        tone={latestSync?.status === "failed" ? "danger" : "default"}
        hint={
          latestSync ? (
            <span className="flex items-center gap-2">
              <span className="tabular-nums">{formatDuration(latestSync.durationMs)}</span>
              <RunStatusBadge status={latestSync.status} />
              <span className="sr-only">{RUN_STATUSES[latestSync.status]}</span>
            </span>
          ) : (
            "No sync has run yet"
          )
        }
      />
    </div>
  );
}
