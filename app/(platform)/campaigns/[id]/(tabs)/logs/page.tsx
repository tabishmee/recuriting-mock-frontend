import type { Metadata } from "next";
import { RunsTable } from "@/components/sync-logs/runs-table";
import { getCampaignRuns } from "@/lib/data/runs";
import { parseSelectedId } from "@/lib/schemas/queries";

export const metadata: Metadata = { title: "Campaign logs" };

export default async function CampaignLogsPage({ params, searchParams }: PageProps<"/campaigns/[id]/logs">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const selectedId = parseSelectedId(query, "run");
  const runs = await getCampaignRuns(id);
  const selected = runs.find((run) => run.id === selectedId);
  // Matching runs have no record-level errors.
  const selectedRun = selected ? { ...selected, recordErrors: [] } : null;

  return (
    <RunsTable
      page={{ rows: runs, total: runs.length, page: 1, pageSize: Math.max(runs.length, 1) }}
      sort={null}
      selectedRun={selectedRun}
      showFilters={false}
    />
  );
}
