"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { campaignTypeOptions } from "@/config/campaign-types";
import { CAMPAIGN_STATUSES } from "@/config/constants";
import { useCan } from "@/components/auth/permissions-provider";
import { DataTable } from "@/components/data-table/data-table";
import { FacetFilter, ResetFilters } from "@/components/data-table/facet-filter";
import { ViewToggle } from "@/components/display/view-toggle";
import { Button } from "@/components/ui/button";
import type { CampaignListItem } from "@/lib/data/campaigns";
import type { Page, SortParam } from "@/lib/types";
import { toOptions } from "@/lib/utils/enum";
import { createCampaignColumns } from "./campaign-columns";
import { DeleteCampaignDialog } from "./delete-campaign-dialog";
import { useDeleteCampaign } from "./use-delete-campaign";

const STATUS_OPTIONS = toOptions(CAMPAIGN_STATUSES);

export function CampaignsTable({ page, sort }: { page: Page<CampaignListItem>; sort: SortParam }) {
  const router = useRouter();
  const canManage = useCan("campaigns.manage");
  const { visible, askDelete, dialog } = useDeleteCampaign(page.rows);
  const columns = useMemo(() => createCampaignColumns(askDelete, canManage), [askDelete, canManage]);
  return (
    <>
      <DataTable
        label="Campaigns"
        columns={columns}
        data={visible}
        total={page.total - (page.rows.length - visible.length)}
        page={page.page}
        pageSize={page.pageSize}
        sort={sort}
        getRowId={(row) => row.id}
        onRowClick={(row) => router.push(`/campaigns/${row.id}/results`)}
        emptyMessage="No campaigns match these filters."
        toolbarEnd={<ViewToggle value="table" />}
        emptyAction={
          canManage ? (
            <Button asChild variant="primary" size="sm">
              <Link href="/campaigns/new">New campaign</Link>
            </Button>
          ) : undefined
        }
        toolbar={
          <>
            <FacetFilter param="type" label="Type" options={campaignTypeOptions} />
            <FacetFilter param="status" label="Status" options={STATUS_OPTIONS} />
            <ResetFilters params={["type", "status"]} />
          </>
        }
      />
      <DeleteCampaignDialog {...dialog} />
    </>
  );
}
