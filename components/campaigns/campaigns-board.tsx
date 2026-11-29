"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { CAMPAIGN_TYPES } from "@/config/campaign-types";
import { CAMPAIGN_STATUSES } from "@/config/constants";
import { useCan } from "@/components/auth/permissions-provider";
import { KanbanBoard, type KanbanColumn } from "@/components/kanban/kanban-board";
import { StatusStackedBar } from "@/components/status/status-stacked-bar";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { updateCampaignStatusAction } from "@/lib/actions/campaigns";
import type { CampaignListItem } from "@/lib/data/campaigns";
import type { CampaignStatus } from "@/lib/types";
import { keysOf } from "@/lib/utils/enum";
import { formatRelative } from "@/lib/utils/format";
import { DeleteCampaignDialog } from "./delete-campaign-dialog";
import { useDeleteCampaign } from "./use-delete-campaign";

const TONE = { draft: "neutral", active: "accent", paused: "possible", completed: "outline" } as const;
const isCampaignStatus = (value: string): value is CampaignStatus => value in CAMPAIGN_STATUSES;

function CampaignCard({ campaign }: { campaign: CampaignListItem }) {
  const { counts } = campaign;
  return (
    <div className="flex flex-col gap-2">
      <div className="min-w-0">
        <Link
          href={`/campaigns/${campaign.id}/results`}
          className="block truncate text-sm font-medium text-ink hover:text-accent hover:underline"
        >
          {campaign.name}
        </Link>
        <p className="truncate text-xs text-ink-muted">
          {CAMPAIGN_TYPES[campaign.type].label} · {campaign.ownerName}
        </p>
      </div>
      <StatusStackedBar counts={counts} />
      <p className="flex justify-between text-xs text-ink-muted tabular-nums">
        <span>
          <span className="font-medium text-strong">{counts.strong}</span> strong ·{" "}
          <span className="font-medium text-possible">{counts.possible}</span> possible
        </span>
        <span>{campaign.lastRunAt ? `ran ${formatRelative(campaign.lastRunAt)}` : "not run yet"}</span>
      </p>
    </div>
  );
}

/** Campaigns grouped by status. Dragging a card changes the campaign's status (for roles that manage campaigns). */
export function CampaignsBoard({ campaigns }: { campaigns: CampaignListItem[] }) {
  const canManage = useCan("campaigns.manage");
  const { visible, askDelete, dialog } = useDeleteCampaign(campaigns);
  const columns: KanbanColumn<CampaignListItem>[] = keysOf(CAMPAIGN_STATUSES).map((status) => {
    const items = visible.filter((campaign) => campaign.status === status);
    return { id: status, title: CAMPAIGN_STATUSES[status], tone: TONE[status], total: items.length, items };
  });

  return (
    <>
      <KanbanBoard
        label="Campaigns by status"
        columns={columns}
        getId={(campaign) => campaign.id}
        renderCard={(campaign) => <CampaignCard campaign={campaign} />}
        readOnly={!canManage}
        renderMenuItems={(campaign) => (
          <>
            <DropdownMenuItem asChild>
              <Link href={`/campaigns/${campaign.id}/results`}>Open results</Link>
            </DropdownMenuItem>
            {canManage ? (
              <>
                <DropdownMenuItem asChild>
                  <Link href={`/campaigns/${campaign.id}/edit`}>Edit campaign</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem tone="danger" onSelect={() => askDelete(campaign)}>
                  <Trash2 /> Delete
                </DropdownMenuItem>
              </>
            ) : null}
          </>
        )}
        onMove={async (campaign, _from, to) => {
          if (!isCampaignStatus(to)) return null;
          const result = await updateCampaignStatusAction({ id: campaign.id, status: to });
          return result.ok ? null : result.error;
        }}
      />
      <DeleteCampaignDialog {...dialog} />
    </>
  );
}
