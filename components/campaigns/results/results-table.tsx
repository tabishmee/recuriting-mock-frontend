"use client";

import { Download, FileSpreadsheet } from "lucide-react";
import { useMemo } from "react";
import { ViewToggle } from "@/components/display/view-toggle";
import { DataTable } from "@/components/data-table/data-table";
import { Button } from "@/components/ui/button";
import type { CampaignResultRow, ResultTab } from "@/lib/data/campaign-results";
import type { MatchSummary } from "@/lib/matching/types";
import type { Page, SortParam } from "@/lib/types";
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
  const exportHref = (format: "csv" | "xlsx") => `/api/campaigns/${campaignId}/export?format=${format}&tab=${tab}`;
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
          <Button asChild variant="secondary" size="sm">
            <a href={exportHref("csv")} download>
              <Download /> Export CSV
            </a>
          </Button>
          <Button asChild variant="secondary" size="sm">
            <a href={exportHref("xlsx")} download>
              <FileSpreadsheet /> Export Excel
            </a>
          </Button>
        </>
      }
    />
  );
}
