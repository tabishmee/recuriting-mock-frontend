"use client";

import { Mail } from "lucide-react";
import { ColumnHeader } from "@/components/data-table/column-header";
import { columnHelper } from "@/components/data-table/features";
import type { EmailRun } from "@/lib/data/email";
import { cn } from "@/lib/utils/cn";
import { formatDateTime, formatNumber } from "@/lib/utils/format";
import { EmailRunStatusBadge, runTargetLabel, shareOf } from "./email-run-parts";

const column = columnHelper<EmailRun>();

/** A count with its share of the recipients beside it. */
const rate = (id: "delivered" | "opened" | "clicked", title: string) =>
  column.accessor(id, {
    header: ({ column: col }) => <ColumnHeader column={col} title={title} />,
    enableSorting: false,
    meta: { label: title, align: "end" },
    cell: ({ row, getValue }) => {
      const share = shareOf(getValue(), row.original.recipients);
      return (
        <span className="tabular-nums">
          {formatNumber(getValue())}
          {share ? <span className="ml-1.5 text-xs text-ink-subtle">{share}</span> : null}
        </span>
      );
    },
  });

export const EMAIL_RUN_COLUMNS = column.columns([
  column.accessor("key", {
    header: "Send",
    enableSorting: false,
    enableHiding: false,
    meta: { label: "Send", cellClassName: "max-w-72" },
    cell: ({ row }) => (
      <span className="flex items-center gap-2.5">
        <span className="grid size-7 shrink-0 place-items-center rounded-md bg-info-soft text-info">
          <Mail aria-hidden className="size-3.5" />
        </span>
        <span className="min-w-0">
          <span className="block truncate font-medium text-ink">{runTargetLabel(row.original)}</span>
          <span className="block truncate text-xs text-ink-muted">By {row.original.actor}</span>
        </span>
      </span>
    ),
  }),
  column.accessor("startedAt", {
    header: "Sent on",
    enableSorting: false,
    meta: { label: "Sent on", cellClassName: "whitespace-nowrap text-ink-muted" },
    cell: ({ getValue }) => formatDateTime(getValue()),
  }),
  column.accessor("recipients", {
    header: "Recipients",
    enableSorting: false,
    meta: { label: "Recipients", align: "end" },
    cell: ({ getValue }) => <span className="font-medium tabular-nums">{formatNumber(getValue())}</span>,
  }),
  rate("delivered", "Delivered"),
  rate("opened", "Opened"),
  rate("clicked", "Clicked"),
  column.accessor("interested", {
    header: "Interested",
    enableSorting: false,
    meta: { label: "Interested", align: "end" },
    cell: ({ getValue }) => <span className={cn("tabular-nums", getValue() > 0 && "font-medium text-strong")}>{formatNumber(getValue())}</span>,
  }),
  column.accessor("issues", {
    header: "Issues",
    enableSorting: false,
    meta: { label: "Issues", align: "end" },
    cell: ({ getValue }) => <span className={cn("tabular-nums", getValue() > 0 && "font-medium text-danger")}>{formatNumber(getValue())}</span>,
  }),
  column.accessor("status", {
    header: "Status",
    enableSorting: false,
    meta: { label: "Status" },
    cell: ({ getValue }) => <EmailRunStatusBadge status={getValue()} />,
  }),
]);
