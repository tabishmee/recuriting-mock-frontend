"use client";

import { useState } from "react";
import { RUN_STATUSES, RUN_TYPES } from "@/config/constants";
import { DataTable } from "@/components/data-table/data-table";
import { FacetFilter, ResetFilters } from "@/components/data-table/facet-filter";
import { useUrlState } from "@/components/data-table/use-url-state";
import type { RunDetail, RunListItem } from "@/lib/data/runs";
import type { Page, SortParam } from "@/lib/types";
import { toOptions } from "@/lib/utils/enum";
import { RUN_COLUMNS } from "./run-columns";
import { RunDrawer } from "./run-drawer";

type RunsTableProps = {
  page: Page<RunListItem>;
  sort: SortParam;
  /** The run named by `?run=` in the URL, opened in the drawer. */
  selectedRun: RunDetail | null;
  showFilters?: boolean;
};

export function RunsTable({ page, sort, selectedRun, showFilters = true }: RunsTableProps) {
  const { setParams } = useUrlState();
  // Closing hides the drawer immediately instead of waiting for the URL round-trip.
  const [dismissedId, setDismissedId] = useState<string | null>(null);
  const openRun = selectedRun && selectedRun.id !== dismissedId ? selectedRun : null;
  const select = (runId: string | null) => {
    setDismissedId(runId ? null : (selectedRun?.id ?? null));
    setParams({ run: runId }, { resetPage: false });
  };

  return (
    <>
      <DataTable
        label="Sync and matching runs"
        columns={RUN_COLUMNS}
        data={page.rows}
        total={page.total}
        page={page.page}
        pageSize={page.pageSize}
        sort={sort}
        getRowId={(row) => row.id}
        onRowClick={(row) => select(row.id)}
        emptyMessage="No runs match these filters."
        showColumnToggle={showFilters}
        toolbar={
          showFilters ? (
            <>
              <FacetFilter param="type" label="Type" options={toOptions(RUN_TYPES)} />
              <FacetFilter param="status" label="Status" options={toOptions(RUN_STATUSES)} />
              <ResetFilters params={["type", "status"]} />
            </>
          ) : undefined
        }
      />
      <RunDrawer run={openRun} onClose={() => select(null)} />
    </>
  );
}
