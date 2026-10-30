import type { Metadata } from "next";
import { DEFAULT_PAGE_SIZE } from "@/config/constants";
import { PageHeader } from "@/components/layout/page-header";
import { RunSyncButton } from "@/components/sync-logs/run-sync-button";
import { RunsTable } from "@/components/sync-logs/runs-table";
import { getRun, listRuns } from "@/lib/data/runs";
import { parseRunQuery, parseSelectedId } from "@/lib/schemas/queries";

export const metadata: Metadata = { title: "Sync & Logs" };

export default async function SyncLogsPage({ searchParams }: PageProps<"/sync-logs">) {
  const params = await searchParams;
  const query = parseRunQuery(params);
  const selectedId = parseSelectedId(params, "run");
  const [page, selectedRun] = await Promise.all([
    listRuns({ ...query, pageSize: DEFAULT_PAGE_SIZE }),
    selectedId ? getRun(selectedId) : Promise.resolve(null),
  ]);

  return (
    <>
      <PageHeader
        title="Sync & Logs"
        description="Every Zoho Analytics sync and matching run. Open a run to see record-level errors."
        actions={<RunSyncButton />}
      />
      <RunsTable page={page} sort={query.sort} selectedRun={selectedRun} />
    </>
  );
}
