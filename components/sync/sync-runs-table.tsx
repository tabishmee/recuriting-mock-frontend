"use client";

import { Eye, RefreshCw } from "lucide-react";
import { columnHelper } from "@/components/data-table/features";
import { DataTable } from "@/components/data-table/data-table";
import { DATE_FILTER_PARAMS, DateFilter } from "@/components/data-table/date-filter";
import { FacetFilter, ResetFilters } from "@/components/data-table/facet-filter";
import { useLocalParam } from "@/components/data-table/use-local-param";
import type { Page, SyncRun } from "@/lib/types";
import { formatDateTime, formatDuration, formatNumber } from "@/lib/utils/format";
import { SyncStatusBadge, triggerLabel } from "./sync-badges";
import { SyncRunSheet } from "./sync-run-sheet";

const column = columnHelper<SyncRun>();
const number = (value: number) => <span className="tabular-nums">{formatNumber(value)}</span>;

const COLUMNS = column.columns([
  column.accessor("mode", {
    id: "run",
    header: "Run",
    enableHiding: false,
    enableSorting: false,
    meta: { label: "Run" },
    cell: ({ row }) => {
      const preview = row.original.mode === "dry_run";
      const Icon = preview ? Eye : RefreshCw;
      return (
        <span className="flex items-center gap-2.5">
          <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-md bg-surface-sunken text-ink-muted">
            <Icon className="size-3.5" />
          </span>
          <span className="min-w-0">
            <span className="block font-medium text-ink">{preview ? "Preview" : "Zoho sync"}</span>
            <span className="block truncate text-xs text-ink-muted">{triggerLabel(row.original)}</span>
          </span>
        </span>
      );
    },
  }),
  column.accessor("startedAt", {
    header: "Started",
    enableSorting: false,
    meta: { label: "Started", cellClassName: "whitespace-nowrap text-ink-muted" },
    cell: ({ getValue }) => formatDateTime(getValue()),
  }),
  column.accessor("durationMs", {
    header: "Duration",
    enableSorting: false,
    meta: { label: "Duration", align: "end", cellClassName: "whitespace-nowrap" },
    cell: ({ row }) =>
      row.original.status === "running" ? (
        <span className="text-xs text-accent">{row.original.phase ?? "Starting"}…</span>
      ) : (
        formatDuration(row.original.durationMs ?? 0)
      ),
  }),
  column.accessor("fetched", { header: "From Zoho", enableSorting: false, meta: { label: "From Zoho", align: "end" }, cell: ({ getValue }) => number(getValue()) }),
  column.accessor("created", { header: "New", enableSorting: false, meta: { label: "New", align: "end" }, cell: ({ getValue }) => number(getValue()) }),
  column.accessor("updated", { header: "Updated", enableSorting: false, meta: { label: "Updated", align: "end" }, cell: ({ getValue }) => number(getValue()) }),
  column.accessor("unchanged", { header: "Unchanged", enableSorting: false, meta: { label: "Unchanged", align: "end" }, cell: ({ getValue }) => number(getValue()) }),
  column.accessor("deleted", {
    header: "Deleted",
    enableSorting: false,
    meta: { label: "Deleted", align: "end" },
    // Previews show what a sync would delete.
    cell: ({ row }) => number(row.original.mode === "dry_run" ? row.original.missingFromSource : row.original.deleted),
  }),
  column.accessor("duplicates", { header: "Duplicates", enableSorting: false, meta: { label: "Duplicates", align: "end" }, cell: ({ getValue }) => number(getValue()) }),
  column.accessor("status", {
    header: "Status",
    enableSorting: false,
    meta: { label: "Status" },
    cell: ({ row }) => <SyncStatusBadge run={row.original} showMode={false} />,
  }),
]);

const STATUS_OPTIONS = [
  { value: "running", label: "Running" },
  { value: "succeeded", label: "Succeeded" },
  { value: "failed", label: "Failed" },
];
const TRIGGER_OPTIONS = [
  { value: "manual", label: "Manual" },
  { value: "schedule", label: "Scheduled" },
  { value: "cli", label: "Command line" },
];
const MODE_OPTIONS = [
  { value: "sync", label: "Sync" },
  { value: "dry_run", label: "Preview" },
];

type SyncRunsTableProps = {
  page: Page<SyncRun>;
  /** The run named by `?run=` when it isn't on this page (a shared link to an older run). */
  linked: SyncRun | null;
};

export function SyncRunsTable({ page, linked }: SyncRunsTableProps) {
  // The row already holds every detail, so the drawer opens and closes without asking the server.
  const [runId, setRunId] = useLocalParam("run");
  const selected = runId ? (page.rows.find((run) => run.id === runId) ?? (linked?.id === runId ? linked : null)) : null;
  return (
    <>
      <DataTable
        label="Sync runs"
        columns={COLUMNS}
        data={page.rows}
        total={page.total}
        page={page.page}
        pageSize={page.pageSize}
        sort={null}
        getRowId={(row) => row.id}
        initialHidden={["duplicates"]}
        onRowClick={(row) => setRunId(row.id)}
        emptyMessage="No sync runs match these filters."
        toolbar={
          <>
            <FacetFilter param="status" label="Status" options={STATUS_OPTIONS} />
            <FacetFilter param="trigger" label="Started by" options={TRIGGER_OPTIONS} />
            <FacetFilter param="mode" label="Type" options={MODE_OPTIONS} />
            <DateFilter />
            <ResetFilters params={["status", "trigger", "mode", ...DATE_FILTER_PARAMS]} />
          </>
        }
      />
      <SyncRunSheet run={selected} onClose={() => setRunId(null)} />
    </>
  );
}
