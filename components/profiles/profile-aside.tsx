import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { DATA_ISSUES } from "@/config/constants";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DataIssue, ProfileDetail } from "@/lib/types";
import { realNow } from "@/lib/utils/clock";
import { formatDate, formatRelative } from "@/lib/utils/format";

export function DataQualityCard({ issues }: { issues: DataIssue[] }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div>
          <CardTitle>Data-quality flags</CardTitle>
          <CardDescription>Values are stored as synced and flagged for cleanup.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        {issues.length ? (
          <ul className="space-y-2">
            {issues.map((issue) => (
              <li key={issue} className="flex items-center gap-2 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
                <AlertTriangle aria-hidden className="size-4 shrink-0" />
                {DATA_ISSUES[issue]}
              </li>
            ))}
          </ul>
        ) : (
          <p className="flex items-center gap-2 text-sm text-strong">
            <CheckCircle2 aria-hidden className="size-4" /> No data issues on this profile.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

/** Where the record came from and when it last changed. */
export function RecordCard({ profile }: { profile: ProfileDetail }) {
  const rows = [
    {
      label: "Profile ID",
      value: <span className="font-mono text-xs break-all">{profile.id}</span>,
    },
    { label: "Modified in Zoho", value: formatDate(profile.modifiedAt) },
    { label: "Last changed here", value: formatRelative(profile.syncedAt, realNow()) },
    { label: "Source", value: "Zoho Analytics · Prospect List" },
  ];
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>Record</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="space-y-2.5 text-sm">
          {rows.map((row) => (
            <div key={row.label}>
              <dt className="text-xs text-ink-muted">{row.label}</dt>
              <dd className="mt-0.5 text-ink">{row.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
