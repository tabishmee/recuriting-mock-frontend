"use client";

import {
  functionalUpdate,
  useTable,
  type ColumnVisibilityState,
  type RowData,
  type SortingState,
  type Updater,
} from "@tanstack/react-table";
import { useState, type ReactNode } from "react";
import { Card } from "@/components/ui/card";
import type { SortParam } from "@/lib/types";
import { ColumnToggle } from "./column-toggle";
import { DataTableBody } from "./data-table-body";
import { dataTableFeatures, type DataTableColumn } from "./features";
import { Pagination } from "./pagination";
import { UrlStateProvider, useSharedUrlState } from "./url-state-context";

export type DataTableProps<TData extends RowData> = {
  /** Must be referentially stable (module scope or useMemo). */
  columns: DataTableColumn<TData>[];
  data: TData[];
  total: number;
  page: number;
  pageSize: number;
  sort: SortParam;
  label: string;
  getRowId: (row: TData) => string;
  /** Filters rendered on the left of the toolbar. */
  toolbar?: ReactNode;
  toolbarEnd?: ReactNode;
  initialHidden?: string[];
  onRowClick?: (row: TData) => void;
  renderExpanded?: (row: TData) => ReactNode;
  emptyMessage: string;
  emptyAction?: ReactNode;
  showColumnToggle?: boolean;
};

/** Server-paginated table shell: toolbar, sortable headers, optional row expansion, pagination. */
export function DataTable<TData extends RowData>(props: DataTableProps<TData>) {
  return (
    <UrlStateProvider>
      <DataTableView {...props} />
    </UrlStateProvider>
  );
}

function DataTableView<TData extends RowData>({
  columns,
  data,
  total,
  page,
  pageSize,
  sort,
  label,
  getRowId,
  toolbar,
  toolbarEnd,
  initialHidden = [],
  onRowClick,
  renderExpanded,
  emptyMessage,
  emptyAction,
  showColumnToggle = true,
}: DataTableProps<TData>) {
  const { setParams, isPending } = useSharedUrlState();
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>(() =>
    Object.fromEntries(initialHidden.map((id) => [id, false])),
  );
  const sorting: SortingState = sort ? [sort] : [];

  const handleSortingChange = (updater: Updater<SortingState>) => {
    const next = functionalUpdate(updater, sorting)[0];
    setParams({ sort: next ? `${next.id}.${next.desc ? "desc" : "asc"}` : null });
  };

  const table = useTable({
    features: dataTableFeatures,
    columns,
    data,
    getRowId,
    manualSorting: true,
    enableMultiSort: false,
    state: { sorting, columnVisibility },
    onSortingChange: handleSortingChange,
    onColumnVisibilityChange: setColumnVisibility,
    getRowCanExpand: () => Boolean(renderExpanded),
  });

  const hasToolbar = Boolean(toolbar || toolbarEnd || showColumnToggle);

  return (
    <Card className="overflow-hidden">
      {hasToolbar ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">{toolbar}</div>
          <div className="flex items-center gap-2">
            {toolbarEnd}
            {showColumnToggle ? <ColumnToggle columns={table.getAllLeafColumns()} /> : null}
          </div>
        </div>
      ) : null}
      <DataTableBody
        table={table}
        label={label}
        isPending={isPending}
        onRowClick={onRowClick}
        renderExpanded={renderExpanded}
        emptyMessage={emptyMessage}
        emptyAction={emptyAction}
      />
      {total > 0 ? <Pagination page={page} pageSize={pageSize} total={total} /> : null}
    </Card>
  );
}
