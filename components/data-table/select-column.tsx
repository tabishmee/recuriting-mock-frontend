"use client";

import type { RowData } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import { columnHelper, type DataTableColumn } from "./features";

/** Checkbox column: the header ticks the rows on this page; shift-click ticks a range. */
export function createSelectColumn<TData extends RowData>(rowLabel: (row: TData) => string): DataTableColumn<TData> {
  return columnHelper<TData>().display({
    id: "select",
    enableHiding: false,
    meta: { headClassName: "w-10 pr-0", cellClassName: "w-10 pr-0" },
    header: ({ table }) => (
      <Checkbox
        aria-label="Select all rows on this page"
        checked={table.getIsAllPageRowsSelected() ? true : table.getIsSomePageRowsSelected() ? "indeterminate" : false}
        onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked === true)}
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        aria-label={`Select ${rowLabel(row.original)}`}
        checked={row.getIsSelected()}
        onClick={row.getToggleSelectedHandler()}
      />
    ),
  });
}
