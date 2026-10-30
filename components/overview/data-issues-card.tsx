import Link from "next/link";
import { DATA_ISSUES } from "@/config/constants";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { keysOf } from "@/lib/utils/enum";
import { formatNumber } from "@/lib/utils/format";

/** Flag counts by issue type, each linking to the filtered profile list. */
export function DataIssuesCard({ byIssue }: { byIssue: Record<string, number> }) {
  const issues = keysOf(DATA_ISSUES)
    .map((issue) => ({ issue, count: byIssue[issue] ?? 0 }))
    .sort((a, b) => b.count - a.count);
  const max = Math.max(1, ...issues.map((item) => item.count));

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Data issues</CardTitle>
          <CardDescription>Stored as synced and flagged for cleanup.</CardDescription>
        </div>
      </CardHeader>
      <ul className="space-y-1 px-3 pb-4">
        {issues.map(({ issue, count }) => (
          <li key={issue}>
            <Link
              href={`/profiles?dataIssues=${issue}`}
              className="block rounded-md px-2 py-1.5 transition-colors duration-150 hover:bg-surface-muted"
            >
              <span className="flex items-center justify-between text-sm">
                <span className="text-ink">{DATA_ISSUES[issue]}</span>
                <span className="font-medium text-ink tabular-nums">{formatNumber(count)}</span>
              </span>
              <span aria-hidden className="mt-1 block h-1 rounded-full bg-surface-sunken">
                <span className="block h-full rounded-full bg-possible" style={{ width: `${(count / max) * 100}%` }} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
