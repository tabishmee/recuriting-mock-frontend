import { SimpleBarChart } from "@/components/charts/simple-bar-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { RunListItem } from "@/lib/data/runs";
import { formatDateTime } from "@/lib/utils/format";

/** Records updated per sync. A failed run shows as an empty slot. */
export function SyncVolumeCard({ syncs }: { syncs: RunListItem[] }) {
  const data = syncs.map((run) => ({
    // Date and time: there can be several syncs on one day.
    label: formatDateTime(run.startedAt).replace(/, \d{4}/, ""),
    value: run.updated,
    detail: run.status === "failed" ? "Sync failed, no records changed" : `${run.flagged} flagged`,
  }));
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Records updated per sync</CardTitle>
          <CardDescription>Last {syncs.length} syncs from Zoho Analytics.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <SimpleBarChart data={data} orientation="columns" valueLabel="Records updated" height={260} />
      </CardContent>
    </Card>
  );
}
