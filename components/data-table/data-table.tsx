"use client";

import {
  functionalUpdate,
  useTable,
  type ColumnVisibilityState,
  type OnChangeFn,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type Updater,
} from "@tanstack/react-table";
import { useMemo, useState, type ReactNode } from "react";
import { Card } from "@/components/ui/card";
import type { SortParam } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { ColumnPicker } from "./column-picker";
import { ColumnToggle } from "./column-toggle";
import { DataTableBody } from "./data-table-body";
import { dataTableFeatures, type DataTableColumn } from "./features";
import { Pagination } from "./pagination";
import { UrlStateProvider, useSharedUrlState } from "./url-state-context";
import { useColumnPreferences, type ColumnPreferences } from "./use-column-preferences";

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
  /** Below xl, the end controls move to their own row instead of squeezing the left ones. */
  wrapToolbar?: boolean;
  /** Full-width row under the toolbar, e.g. active filter chips. */
  toolbarBottom?: ReactNode;
  initialHidden?: string[];
  /** Remembered, capped column choice with a searchable picker (replaces `initialHidden`). Must be stable. */
  columnPreferences?: ColumnPreferences;
  onRowClick?: (row: TData) => void;
  renderExpanded?: (row: TData) => ReactNode;
  /** Clicking anywhere on a row (outside its controls) opens its expanded details. */
  expandOnRowClick?: boolean;
  /** Ticked rows by id; kept by the caller so a selection survives paging. */
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: OnChangeFn<RowSelectionState>;
  emptyMessage: string;
  emptyAction?: ReactNode;
  showColumnToggle?: boolean;
};

const NO_SELECTION: RowSelectionState = {};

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
  toolbarBottom,
  wrapToolbar = false,
  initialHidden = [],
  columnPreferences,
  onRowClick,
  renderExpanded,
  expandOnRowClick = false,
  rowSelection = NO_SELECTION,
  onRowSelectionChange,
  emptyMessage,
  emptyAction,
  showColumnToggle = true,
}: DataTableProps<TData>) {
  const { setParams, isPending } = useSharedUrlState();
  const [localVisibility, setColumnVisibility] = useState<ColumnVisibilityState>(() =>
    Object.fromEntries(initialHidden.map((id) => [id, false])),
  );
  const hideableIds = useMemo(
    () => columns.flatMap((column) => (column.enableHiding === false || !column.id ? [] : [column.id])),
    [columns],
  );
  const preferences = useColumnPreferences(columnPreferences, hideableIds);
  const columnVisibility = useMemo<ColumnVisibilityState>(
    () =>
      columnPreferences
        ? Object.fromEntries(hideableIds.map((id) => [id, preferences.visible.includes(id)]))
        : localVisibility,
    [columnPreferences, hideableIds, preferences.visible, localVisibility],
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
    state: { sorting, columnVisibility, rowSelection },
    onSortingChange: handleSortingChange,
    onRowSelectionChange,
    onColumnVisibilityChange: setColumnVisibility,
    getRowCanExpand: () => Boolean(renderExpanded),
  });

  const hasToolbar = Boolean(toolbar || toolbarEnd || showColumnToggle);

  return (
    <Card className="overflow-hidden">
      {hasToolbar ? (
        <div data-profile-toolbar className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div data-profile-toolbar-filters className={cn("flex min-w-0 flex-wrap items-center gap-2", wrapToolbar ? "flex-[1_1_auto] xl:flex-[1_1_0%]" : "flex-1")}>{toolbar}</div>
          <div data-profile-toolbar-actions className="flex shrink-0 items-center gap-2 self-start">
            {toolbarEnd}
            {showColumnToggle && columnPreferences ? (
              <ColumnPicker
                columns={table.getAllLeafColumns().flatMap((column) =>
                  column.getCanHide()
                    ? [{ id: column.id, label: column.columnDef.meta?.label ?? column.id, section: column.columnDef.meta?.section ?? "Columns" }]
                    : [],
                )}
                visible={preferences.visible}
                max={columnPreferences.max}
                onChange={preferences.setVisible}
                onReset={preferences.reset}
              />
            ) : null}
            {showColumnToggle && !columnPreferences ? <ColumnToggle columns={table.getAllLeafColumns()} /> : null}
          </div>
        </div>
      ) : null}
      {toolbarBottom}
      <DataTableBody
        table={table}
        label={label}
        isPending={isPending}
        onRowClick={onRowClick}
        renderExpanded={renderExpanded}
        expandOnRowClick={expandOnRowClick}
        emptyMessage={emptyMessage}
        emptyAction={emptyAction}
      />
      {total > 0 ? <Pagination page={page} pageSize={pageSize} total={total} /> : null}
    </Card>
  );
}
