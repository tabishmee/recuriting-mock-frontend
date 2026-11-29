"use client";

import type { RowSelectionState } from "@tanstack/react-table";
import { X } from "lucide-react";
import { useMemo, useState } from "react";
import { useCan } from "@/components/auth/permissions-provider";
import { DataTable } from "@/components/data-table/data-table";
import { createSelectColumn } from "@/components/data-table/select-column";
import { ViewToggle } from "@/components/display/view-toggle";
import { SendEmailDialog } from "@/components/email/send-email-dialog";
import { Button } from "@/components/ui/button";
import type { CampaignResultRow, ResultTab } from "@/lib/data/campaign-results";
import type { MatchSummary } from "@/lib/matching/types";
import type { Page, SortParam } from "@/lib/types";
import { formatNumber } from "@/lib/utils/format";
import { ExportDialog } from "./export-dialog";
import { ResultChecks } from "./result-checks";
import { createResultColumns } from "./result-columns";
import { RESULT_TABS, ResultTabs } from "./result-tabs";

type ResultsTableProps = {
  campaignId: string;
  page: Page<CampaignResultRow>;
  summary: MatchSummary;
  tab: ResultTab;
  sort: SortParam;
};

export function ResultsTable({ campaignId, page, summary, tab, sort }: ResultsTableProps) {
  const canSend = useCan("email.send");
  const canExport = useCan("results.export");
  const canOverride = useCan("campaigns.manage");
  // Ticking rows only serves Send email, so the checkboxes come with it.
  const columns = useMemo(
    () => [...(canSend ? [createSelectColumn<CampaignResultRow>((row) => row.company)] : []), ...createResultColumns(campaignId, canOverride)],
    [campaignId, canSend, canOverride],
  );
  // Ticked rows survive paging; a different status tab starts a new selection.
  const [selection, setSelection] = useState<{ tab: ResultTab; rows: RowSelectionState }>({ tab, rows: {} });
  const rows = selection.tab === tab ? selection.rows : {};
  const selectedIds = Object.keys(rows);
  const tabInfo = RESULT_TABS.find((item) => item.id === tab) ?? RESULT_TABS[0];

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
      rowSelection={rows}
      onRowSelectionChange={(updater) =>
        setSelection({ tab, rows: typeof updater === "function" ? updater(rows) : updater })
      }
      renderExpanded={(row) => <ResultChecks row={row} />}
      emptyMessage="No profiles in this status yet."
      toolbar={<ResultTabs active={tab} summary={summary} />}
      wrapToolbar
      toolbarBottom={
        selectedIds.length ? (
          <div className="flex items-center gap-3 border-b border-border bg-accent-soft px-4 py-1.5 text-xs text-accent">
            <span className="font-medium tabular-nums">
              {formatNumber(selectedIds.length)} {selectedIds.length === 1 ? "profile" : "profiles"} selected
            </span>
            <span className="hidden text-ink-muted sm:inline">Send email can start the sequence for just these.</span>
            <Button variant="link" size="sm" className="ml-auto h-auto text-xs" onClick={() => setSelection({ tab, rows: {} })}>
              Clear <X />
            </Button>
          </div>
        ) : null
      }
      toolbarEnd={
        <>
          {canSend ? (
            <SendEmailDialog
              campaignId={campaignId}
              tab={tab}
              tabLabel={tabInfo.label}
              tabCount={tabInfo.count(summary)}
              selectedIds={selectedIds}
              onSent={() => setSelection({ tab, rows: {} })}
            />
          ) : null}
          <ViewToggle value="table" />
          {canExport ? <ExportDialog campaignId={campaignId} counts={summary} defaultTab={tab} /> : null}
        </>
      }
    />
  );
}
