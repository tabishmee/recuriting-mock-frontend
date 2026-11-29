import { Info } from "lucide-react";
import type { Metadata } from "next";
import { DEFAULT_PAGE_SIZE } from "@/config/constants";
import { ServiceUnavailable } from "@/components/feedback/service-unavailable";
import { PageHeader } from "@/components/layout/page-header";
import { RunSyncButton } from "@/components/sync/run-sync-button";
import { SyncLivePoller } from "@/components/sync/sync-live-poller";
import { SyncOverview } from "@/components/sync/sync-overview";
import { SyncRunsTable } from "@/components/sync/sync-runs-table";
import { getCurrentUser } from "@/lib/auth/current-user";
import { can } from "@/lib/auth/permissions";
import { getSyncRun, getSyncRuns, getSyncStatus, isSyncServiceUp } from "@/lib/data/sync";
import { parseSelectedId, parseSyncRunQuery } from "@/lib/schemas/queries";

export const metadata: Metadata = { title: "Sync & Logs" };

export default async function SyncLogsPage({ searchParams }: PageProps<"/sync-logs">) {
  const params = await searchParams;
  const query = parseSyncRunQuery(params);
  const selectedId = parseSelectedId(params, "run");

  let data;
  try {
    const [status, page, user] = await Promise.all([getSyncStatus(), getSyncRuns({ ...query, pageSize: DEFAULT_PAGE_SIZE }), getCurrentUser()]);
    // A linked run that is on this page comes from its row; only an older one needs its own request.
    const linked = selectedId && !page.rows.some((run) => run.id === selectedId) ? await getSyncRun(selectedId) : null;
    data = { status, page, user, linked };
  } catch (error) {
    if (!(await isSyncServiceUp())) return <ServiceUnavailable what="Sync logs" />;
    throw error;
  }
  const { status, page, user, linked } = data;
  const locked = !status.controls.enabled;
  const lockedReason = locked ? "Syncing from the dashboard is turned off for now" : undefined;

  return (
    <>
      <PageHeader
        title="Sync & Logs"
        description="Zoho Analytics syncs: run one now, preview what would change, or let the schedule run it in the background."
        actions={<RunSyncButton running={Boolean(status.running)} canRun={can(user.role, "sync.run")} disabledReason={lockedReason} />}
      />
      {locked ? (
        <p className="mb-4 flex items-start gap-2 rounded-lg border border-border bg-surface-muted px-4 py-3 text-sm text-ink-muted">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            Syncing and scheduling from the dashboard are turned off for now. Syncs are run on the server, and every run still
            shows up below.
          </span>
        </p>
      ) : null}
      <SyncLivePoller running={Boolean(status.running)} />
      <SyncOverview status={status} canEditSchedule={!locked && can(user.role, "sync.schedule")} lockedReason={lockedReason} />
      <SyncRunsTable page={page} linked={linked} />
    </>
  );
}
