"use client";

import type { Column, RowData } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { DataTableFeatures } from "./features";

type ColumnHeaderProps<TData extends RowData, TValue> = {
  column: Column<DataTableFeatures, TData, TValue>;
  title: string;
  className?: string;
};

/** Sortable header button. aria-sort is set on the <th> by the table. */
export function ColumnHeader<TData extends RowData, TValue>({ column, title, className }: ColumnHeaderProps<TData, TValue>) {
  if (!column.getCanSort()) return <span className={className}>{title}</span>;
  const sorted = column.getIsSorted();
  const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ChevronsUpDown;
  return (
    <button
      type="button"
      onClick={column.getToggleSortingHandler()}
      className={cn(
        "-mx-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-1 transition-colors duration-150 hover:bg-surface-sunken hover:text-ink",
        sorted && "text-ink",
        className,
      )}
    >
      {title}
      <Icon aria-hidden className={cn("size-3.5", !sorted && "opacity-50")} />
      <span className="sr-only">
        {sorted ? `, sorted ${sorted === "asc" ? "ascending" : "descending"}` : ", sortable"}
      </span>
    </button>
  );
}
