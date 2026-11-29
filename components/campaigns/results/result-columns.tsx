"use client";

import { AlertCircle, ChevronRight, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { ColumnHeader } from "@/components/data-table/column-header";
import { columnHelper } from "@/components/data-table/features";
import { DataIssueChips } from "@/components/status/data-issue-chips";
import { InOtherCampaignBadge, MatchStatusBadge } from "@/components/status/status-badges";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { CampaignResultRow } from "@/lib/data/campaign-results";
import { cn } from "@/lib/utils/cn";
import { ResultStatusMenuItems } from "./result-status-menu";

const column = columnHelper<CampaignResultRow>();

/** Builds the columns for one campaign, so the status menu knows where to write. The menu only for `canOverride`. */
export function createResultColumns(campaignId: string, canOverride = true) {
  if (!canOverride) return dataColumns(campaignId);
  return column.columns([
    ...dataColumns(campaignId),
    column.display({
      id: "actions",
      enableHiding: false,
      meta: { headClassName: "w-10", cellClassName: "w-10" },
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${row.original.company}`}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56">
            <ResultStatusMenuItems campaignId={campaignId} row={row.original} />
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    }),
  ]);
}

/** Profile links stay inside the campaign, so "back" returns to these results. */
const dataColumns = (campaignId: string) => column.columns([
  column.display({
    id: "expand",
    enableHiding: false,
    meta: { headClassName: "w-10", cellClassName: "w-10" },
    header: () => <span className="sr-only">Expand</span>,
    cell: ({ row }) => (
      <button
        type="button"
        onClick={row.getToggleExpandedHandler()}
        aria-expanded={row.getIsExpanded()}
        aria-label={`${row.getIsExpanded() ? "Hide" : "Show"} criteria for ${row.original.company}`}
        className="grid size-7 place-items-center rounded-md text-ink-muted transition-colors hover:bg-surface-sunken hover:text-ink"
      >
        <ChevronRight aria-hidden className={cn("size-4 transition-transform duration-200", row.getIsExpanded() && "rotate-90")} />
      </button>
    ),
  }),
  column.accessor("company", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Company" />,
    enableHiding: false,
    meta: { label: "Company", cellClassName: "max-w-72" },
    cell: ({ row }) => (
      <Link href={`/campaigns/${campaignId}/profiles/${row.original.profileId}`} className="block truncate font-medium text-ink hover:text-accent hover:underline">
        {row.original.company}
      </Link>
    ),
  }),
  column.accessor("state", {
    header: ({ column: col }) => <ColumnHeader column={col} title="State" />,
    meta: { label: "State" },
    cell: ({ getValue }) => getValue() ?? <span className="text-ink-subtle">—</span>,
  }),
  column.accessor("status", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Status" />,
    meta: { label: "Status" },
    cell: ({ row }) => (
      <span className="inline-flex items-center gap-1.5">
        <MatchStatusBadge status={row.original.status} needsReview={row.original.needsReview} />
        {row.original.excludedBy.length && !row.original.override ? (
          <InOtherCampaignBadge campaigns={row.original.excludedBy} />
        ) : null}
        {row.original.override ? (
          <span className="text-[11px] text-ink-muted" title={`Set manually by ${row.original.override.by}`}>
            manual
          </span>
        ) : null}
      </span>
    ),
  }),
  column.accessor("requiredMet", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Required met" />,
    meta: { label: "Required met", align: "end" },
    cell: ({ row }) => (
      <span className={cn("tabular-nums", row.original.requiredMet < row.original.requiredTotal && "text-ink-muted")}>
        {row.original.requiredMet}/{row.original.requiredTotal}
      </span>
    ),
  }),
  column.accessor("preferredPct", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Preferred" />,
    meta: { label: "Preferred %", align: "end" },
    cell: ({ row }) =>
      row.original.preferredTotal ? (
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="h-1 w-12 overflow-hidden rounded-full bg-surface-sunken">
            <span className="block h-full rounded-full bg-accent" style={{ width: `${row.original.preferredPct}%` }} />
          </span>
          <span className="w-9 text-right tabular-nums">{row.original.preferredPct}%</span>
        </span>
      ) : (
        <span className="text-ink-subtle">n/a</span>
      ),
  }),
  column.accessor("flags", {
    header: "Flags",
    enableSorting: false,
    meta: { label: "Flags" },
    cell: ({ getValue }) => <DataIssueChips issues={getValue()} />,
  }),
  column.accessor("email", {
    header: "Email",
    enableSorting: false,
    meta: { label: "Email", cellClassName: "max-w-60" },
    cell: ({ row }) => (
      <span className={cn("flex items-center gap-1.5 truncate", row.original.hasUsableEmail ? "text-ink-muted" : "text-danger")}>
        {!row.original.hasUsableEmail ? <AlertCircle aria-label="Unusable email" className="size-3.5 shrink-0" /> : null}
        <span className="truncate">{row.original.email ?? "No email"}</span>
      </span>
    ),
  }),
]);
