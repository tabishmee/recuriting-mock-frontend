"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { campaignTypeOptions } from "@/config/campaign-types";
import { CAMPAIGN_STATUSES } from "@/config/constants";
import { DataTable } from "@/components/data-table/data-table";
import { FacetFilter, ResetFilters } from "@/components/data-table/facet-filter";
import { ViewToggle } from "@/components/display/view-toggle";
import { Button } from "@/components/ui/button";
import type { CampaignListItem } from "@/lib/data/campaigns";
import type { Page, SortParam } from "@/lib/types";
import { toOptions } from "@/lib/utils/enum";
import { CAMPAIGN_COLUMNS } from "./campaign-columns";

const STATUS_OPTIONS = toOptions(CAMPAIGN_STATUSES);

export function CampaignsTable({ page, sort }: { page: Page<CampaignListItem>; sort: SortParam }) {
  const router = useRouter();
  return (
    <DataTable
      label="Campaigns"
      columns={CAMPAIGN_COLUMNS}
      data={page.rows}
      total={page.total}
      page={page.page}
      pageSize={page.pageSize}
      sort={sort}
      getRowId={(row) => row.id}
      onRowClick={(row) => router.push(`/campaigns/${row.id}/results`)}
      emptyMessage="No campaigns match these filters."
      toolbarEnd={<ViewToggle value="table" />}
      emptyAction={
        <Button asChild variant="primary" size="sm">
          <Link href="/campaigns/new">New campaign</Link>
        </Button>
      }
      toolbar={
        <>
          <FacetFilter param="type" label="Type" options={campaignTypeOptions} />
          <FacetFilter param="status" label="Status" options={STATUS_OPTIONS} />
          <ResetFilters params={["type", "status"]} />
        </>
      }
    />
  );
}
