"use client";

import type { ReactTable, RowData } from "@tanstack/react-table";
import { AnimatePresence, motion } from "motion/react";
import { Fragment, type MouseEvent, type ReactNode } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils/cn";
import type { DataTableFeatures } from "./features";

type DataTableBodyProps<TData extends RowData> = {
  table: ReactTable<DataTableFeatures, TData>;
  label: string;
  isPending: boolean;
  onRowClick?: (row: TData) => void;
  renderExpanded?: (row: TData) => ReactNode;
  expandOnRowClick?: boolean;
  emptyMessage: string;
  emptyAction?: ReactNode;
};

/** Ignore row clicks that started on a control inside the row. */
function isFromControl(event: MouseEvent) {
  return event.target instanceof Element && Boolean(event.target.closest("a,button,input,[role=checkbox]"));
}

export function DataTableBody<TData extends RowData>({
  table,
  label,
  isPending,
  onRowClick,
  renderExpanded,
  expandOnRowClick = false,
  emptyMessage,
  emptyAction,
}: DataTableBodyProps<TData>) {
  const rows = table.getRowModel().rows;
  const columnCount = table.getVisibleLeafColumns().length;

  return (
    <div aria-busy={isPending} className={cn("transition-opacity duration-200", isPending && "opacity-60")}>
      <Table aria-label={label}>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id} className="hover:bg-transparent">
              {group.headers.map((header) => {
                const meta = header.column.columnDef.meta;
                const sorted = header.column.getIsSorted();
                return (
                  <TableHead
                    key={header.id}
                    aria-sort={sorted ? (sorted === "asc" ? "ascending" : "descending") : undefined}
                    className={cn(meta?.align === "end" && "text-right", meta?.headClassName)}
                  >
                    {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columnCount}>
                <EmptyState message={emptyMessage} action={emptyAction} />
              </TableCell>
            </TableRow>
          ) : null}
          {rows.map((row) => {
            const expanded = row.getIsExpanded();
            const toggles = expandOnRowClick && Boolean(renderExpanded);
            const handleClick = onRowClick ?? (toggles ? () => row.toggleExpanded() : undefined);
            return (
              <Fragment key={row.id}>
                <TableRow
                  data-state={expanded || row.getIsSelected() ? "selected" : undefined}
                  onClick={handleClick ? (event) => !isFromControl(event) && handleClick(row.original) : undefined}
                  className={cn("group/row hover:bg-surface-muted", handleClick && "cursor-pointer")}
                >
                  {row.getVisibleCells().map((cell) => {
                    const meta = cell.column.columnDef.meta;
                    return (
                      <TableCell
                        key={cell.id}
                        className={cn("whitespace-nowrap", meta?.align === "end" && "text-right", meta?.cellClassName)}
                      >
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    );
                  })}
                </TableRow>
                <AnimatePresence initial={false}>
                  {expanded && renderExpanded ? (
                    <motion.tr
                      key="expanded"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="border-b border-border bg-surface-muted"
                    >
                      <td colSpan={columnCount} className="p-0">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: "auto" }}
                          exit={{ height: 0 }}
                          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          {renderExpanded(row.original)}
                        </motion.div>
                      </td>
                    </motion.tr>
                  ) : null}
                </AnimatePresence>
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
