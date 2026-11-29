"use client";

import { GitCompareArrows, RefreshCw } from "lucide-react";
import { ColumnHeader } from "@/components/data-table/column-header";
import { columnHelper } from "@/components/data-table/features";
import { RunStatusBadge } from "@/components/status/status-badges";
import type { RunListItem } from "@/lib/data/runs";
import { cn } from "@/lib/utils/cn";
import { formatDateTime, formatDuration, formatNumber } from "@/lib/utils/format";

const column = columnHelper<RunListItem>();

const count = (id: "processed" | "added" | "updated" | "flagged" | "errors", title: string, sortable = true) =>
  column.accessor(id, {
    header: ({ column: col }) => <ColumnHeader column={col} title={title} />,
    enableSorting: sortable,
    meta: { label: title, align: "end" },
    cell: ({ getValue }) => {
      const value = getValue();
      const alert = (id === "errors" || id === "flagged") && value > 0;
      return <span className={cn("tabular-nums", alert && (id === "errors" ? "text-danger" : "text-possible"))}>{formatNumber(value)}</span>;
    },
  });

export const RUN_COLUMNS = column.columns([
  column.accessor("type", {
    header: "Run",
    enableSorting: false,
    enableHiding: false,
    meta: { label: "Run", cellClassName: "max-w-72" },
    cell: ({ row }) => {
      const Icon = row.original.type === "sync" ? RefreshCw : GitCompareArrows;
      return (
        <span className="flex items-center gap-2.5">
          <span
            className={cn(
              "grid size-7 shrink-0 place-items-center rounded-md",
              row.original.type === "sync" ? "bg-surface-sunken text-ink-muted" : "bg-accent-soft text-accent",
            )}
          >
            <Icon aria-hidden className="size-3.5" />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-medium text-ink">
              {row.original.type === "sync" ? "Zoho sync" : "Matching"}
            </span>
            <span className="block truncate text-xs text-ink-muted">
              {row.original.campaignName ?? `Triggered by ${row.original.triggeredBy}`}
            </span>
          </span>
        </span>
      );
    },
  }),
  column.accessor("startedAt", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Started" />,
    meta: { label: "Started", cellClassName: "whitespace-nowrap text-ink-muted" },
    cell: ({ getValue }) => formatDateTime(getValue()),
  }),
  column.accessor("durationMs", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Duration" />,
    meta: { label: "Duration", align: "end" },
    cell: ({ getValue }) => <span className="tabular-nums">{formatDuration(getValue())}</span>,
  }),
  count("processed", "Processed"),
  count("added", "Added", false),
  count("updated", "Updated", false),
  count("flagged", "Flagged"),
  count("errors", "Errors"),
  column.accessor("status", {
    header: "Status",
    enableSorting: false,
    meta: { label: "Status" },
    cell: ({ getValue }) => <RunStatusBadge status={getValue()} />,
  }),
]);
