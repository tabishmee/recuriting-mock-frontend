"use client";

import { useState } from "react";
import { DataTable } from "@/components/data-table/data-table";
import { useUrlState } from "@/components/data-table/use-url-state";
import { SyncLivePoller } from "@/components/sync/sync-live-poller";
import type { EmailRun, EmailRunDetail } from "@/lib/data/email";
import { EMAIL_RUN_COLUMNS } from "./email-run-columns";
import { EmailRunSheet } from "./email-run-sheet";

type EmailRunsTableProps = {
  campaignId: string;
  runs: EmailRun[];
  /** The send named by `?send=` in the URL, opened in the side panel. */
  selected: EmailRunDetail | null;
};

/** One row per "Send email", like the matching runs; a row opens its numbers in the side panel. */
export function EmailRunsTable({ campaignId, runs, selected }: EmailRunsTableProps) {
  const { setParams } = useUrlState();
  // Closing hides the panel immediately instead of waiting for the URL round-trip.
  const [dismissed, setDismissed] = useState<string | null>(null);
  const open = selected && selected.key !== dismissed ? selected : null;
  const select = (key: string | null) => {
    setDismissed(key ? null : (selected?.key ?? null));
    setParams({ send: key }, { resetPage: false });
  };
  const busy = runs.some((run) => run.status === "queued" || run.status === "running");

  return (
    <>
      <SyncLivePoller running={busy} />
      <DataTable
        label="Email sends"
        columns={EMAIL_RUN_COLUMNS}
        data={runs}
        total={runs.length}
        page={1}
        pageSize={Math.max(runs.length, 1)}
        sort={null}
        getRowId={(row) => row.key}
        onRowClick={(row) => select(row.key)}
        emptyMessage="No emails sent yet. Send email from the Profiles tab to start."
        showColumnToggle={false}
      />
      <EmailRunSheet campaignId={campaignId} run={open} onClose={() => select(null)} />
    </>
  );
}
