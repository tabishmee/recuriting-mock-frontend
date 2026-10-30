"use client";

import Link from "next/link";
import { CAMPAIGN_TYPES } from "@/config/campaign-types";
import { ColumnHeader } from "@/components/data-table/column-header";
import { columnHelper } from "@/components/data-table/features";
import { CampaignStatusBadge } from "@/components/status/status-badges";
import { StatusStackedBar } from "@/components/status/status-stacked-bar";
import type { CampaignListItem } from "@/lib/data/campaigns";
import { cn } from "@/lib/utils/cn";
import { formatDate, formatNumber } from "@/lib/utils/format";

const column = columnHelper<CampaignListItem>();

function CountCell({ value, tone }: { value: number; tone: "strong" | "possible" | "ncq" }) {
  const dot = { strong: "bg-strong", possible: "bg-possible", ncq: "bg-border-strong" }[tone];
  return (
    <span className="inline-flex items-center justify-end gap-1.5 tabular-nums">
      <span aria-hidden className={cn("size-1.5 rounded-full", dot)} />
      {formatNumber(value)}
    </span>
  );
}

export const CAMPAIGN_COLUMNS = column.columns([
  column.accessor("name", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Campaign" />,
    enableHiding: false,
    meta: { label: "Campaign", cellClassName: "min-w-72" },
    cell: ({ row }) => (
      <div className="py-1.5">
        <Link
          href={`/campaigns/${row.original.id}/results`}
          className="font-medium text-ink hover:text-accent hover:underline"
        >
          {row.original.name}
        </Link>
        <StatusStackedBar counts={row.original.counts} className="mt-1.5 max-w-64" />
      </div>
    ),
  }),
  column.accessor("type", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Type" />,
    meta: { label: "Type", cellClassName: "whitespace-nowrap text-ink-muted" },
    cell: ({ getValue }) => CAMPAIGN_TYPES[getValue()].label,
  }),
  column.accessor("status", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Status" />,
    meta: { label: "Status" },
    cell: ({ getValue }) => <CampaignStatusBadge status={getValue()} />,
  }),
  column.accessor("ownerName", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Owner" />,
    meta: { label: "Owner", cellClassName: "whitespace-nowrap" },
  }),
  column.accessor("createdAt", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Created" />,
    meta: { label: "Created", cellClassName: "whitespace-nowrap text-ink-muted" },
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  column.accessor((row) => row.counts.strong, {
    id: "strong",
    header: ({ column: col }) => <ColumnHeader column={col} title="Strong" />,
    meta: { label: "Strong", align: "end" },
    cell: ({ getValue }) => <CountCell value={getValue()} tone="strong" />,
  }),
  column.accessor((row) => row.counts.possible, {
    id: "possible",
    header: ({ column: col }) => <ColumnHeader column={col} title="Possible" />,
    meta: { label: "Possible", align: "end" },
    cell: ({ getValue }) => <CountCell value={getValue()} tone="possible" />,
  }),
  column.accessor((row) => row.counts.ncq, {
    id: "ncq",
    header: ({ column: col }) => <ColumnHeader column={col} title="NCQ" />,
    meta: { label: "NCQ", align: "end" },
    cell: ({ getValue }) => <CountCell value={getValue()} tone="ncq" />,
  }),
]);
