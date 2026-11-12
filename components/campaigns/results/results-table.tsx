"use client";

import { useMemo } from "react";
import { ViewToggle } from "@/components/display/view-toggle";
import { DataTable } from "@/components/data-table/data-table";
import type { CampaignResultRow, ResultTab } from "@/lib/data/campaign-results";
import type { MatchSummary } from "@/lib/matching/types";
import type { Page, SortParam } from "@/lib/types";
import { ExportDialog } from "./export-dialog";
import { ResultChecks } from "./result-checks";
import { createResultColumns } from "./result-columns";
import { ResultTabs } from "./result-tabs";

type ResultsTableProps = {
  campaignId: string;
  page: Page<CampaignResultRow>;
  summary: MatchSummary;
  tab: ResultTab;
  sort: SortParam;
};

export function ResultsTable({ campaignId, page, summary, tab, sort }: ResultsTableProps) {
  const columns = useMemo(() => createResultColumns(campaignId), [campaignId]);
  return (
    <DataTable
      label="Campaign results"
      columns={columns}
      data={page.rows}
      total={page.total}
      page={page.page}
      pageSize={page.pageSize}
      sort={sort}
      getRowId={(row) => row.profileId}
      renderExpanded={(row) => <ResultChecks row={row} />}
      emptyMessage="No profiles in this status yet."
      toolbar={<ResultTabs active={tab} summary={summary} />}
      toolbarEnd={
        <>
          <ViewToggle value="table" />
          <ExportDialog campaignId={campaignId} counts={summary} defaultTab={tab} />
        </>
      }
    />
  );
}
