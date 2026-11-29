import { AlertTriangle, CheckCircle2, Copy, Flag as FlagIcon } from "lucide-react";
import { DATA_ISSUES } from "@/config/constants";
import { Badge } from "@/components/ui/badge";
import type { ProfileDetail } from "@/lib/types";
import { EmptyState, type Flag } from "./detail/cells";
import { TableCard } from "./detail/record-table";

const RELATED = [
  { key: "personnel", label: "Owners & personnel", name: (row: Record<string, unknown>) => row.name },
  { key: "licenses", label: "Licenses", name: (row: Record<string, unknown>) => row.licenseType },
  { key: "certifications", label: "Certifications", name: (row: Record<string, unknown>) => row.certType },
  { key: "clientSections", label: "Client programs", name: (row: Record<string, unknown>) => row.program },
  { key: "fortifiedPersonnel", label: "FORTIFIED personnel", name: (row: Record<string, unknown>) => row.name },
  { key: "coiRequests", label: "COI requests", name: (row: Record<string, unknown>) => row.certHolder },
  { key: "icuUploads", label: "Certificate uploads", name: (row: Record<string, unknown>) => row.certHolder },
] as const;

type FlagLine = Flag & { id: string; table: string; row?: string };

/** Every flag on the profile and its related rows, plus duplicate rows, flattened for one list. */
export function qualityOf(profile: ProfileDetail) {
  const flags: FlagLine[] = profile.flagged.map((flag) => ({ ...flag, id: `profile:${flag.field}`, table: "Profile" }));
  const duplicates: { table: string; row: string; copies: number; id: string }[] = [];
  for (const { key, label, name } of RELATED) {
    for (const row of profile[key] as (Record<string, unknown> & { id: string; copies: number; flagged: Flag[] })[]) {
      const rowName = String(name(row) ?? "Unnamed row");
      for (const flag of row.flagged) flags.push({ ...flag, id: `${row.id}:${flag.field}`, table: label, row: rowName });
      if (row.copies > 1) duplicates.push({ table: label, row: rowName, copies: row.copies, id: row.id });
    }
  }
  const issues = profile.dataIssues.filter((issue) => issue !== "flagged_values");
  return { flags, duplicates, issues, count: flags.length + issues.length };
}

/** Data-quality tab: profile-level issues, values that failed cleaning (raw text kept), and duplicated rows. */
export function DataQualityTab({ profile }: { profile: ProfileDetail }) {
  const { flags, duplicates, issues } = qualityOf(profile);
  return (
    <div className="flex flex-col gap-5">
      <TableCard title="Data issues" icon={AlertTriangle} count={issues.length} description="Checks run on every sync.">
        {issues.length ? (
          <div className="flex flex-wrap gap-2 px-5 py-4">
            {issues.map((issue) => (
              <Badge key={issue} tone="danger">
                <AlertTriangle aria-hidden /> {DATA_ISSUES[issue]}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="flex items-center gap-2 px-5 py-4 text-sm text-strong">
            <CheckCircle2 aria-hidden className="size-4" /> No data issues on this profile.
          </p>
        )}
      </TableCard>

      <TableCard title="Flagged values" icon={FlagIcon} count={flags.length} description="Values that failed cleaning in the sync. The raw Zoho text is kept as is.">
        {flags.length ? (
          <ul className="divide-y divide-border">
            {flags.map((flag) => (
              <li key={flag.id} className="grid grid-cols-1 gap-1 px-5 py-2.5 text-sm sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_minmax(0,14rem)] sm:items-center sm:gap-4">
                <span className="min-w-0">
                  <span className="block truncate font-medium text-ink">{flag.label}</span>
                  <span className="block truncate text-xs text-ink-muted">{flag.row ? `${flag.table} · ${flag.row}` : flag.table}</span>
                </span>
                <code className="max-w-full min-w-0 justify-self-start truncate rounded bg-surface-sunken px-1.5 py-0.5 font-mono text-xs text-ink" title={flag.raw}>
                  {flag.raw}
                </code>
                <span className="flex items-center gap-1.5 text-possible">
                  <span aria-hidden className="size-2 shrink-0 rounded-full bg-possible" />
                  {flag.problem}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={CheckCircle2} title="Nothing flagged" description="Every synced value passed cleaning." />
        )}
      </TableCard>

      {duplicates.length ? (
        <TableCard title="Duplicate rows" icon={Copy} count={duplicates.length} description="Rows Zoho has more than once; they are shown once here.">
          <ul className="divide-y divide-border">
            {duplicates.map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-4 px-5 py-2.5 text-sm">
                <span className="min-w-0 truncate">
                  <span className="font-medium text-ink">{row.row}</span>
                  <span className="text-ink-muted"> · {row.table}</span>
                </span>
                <Badge tone="outline">×{row.copies}</Badge>
              </li>
            ))}
          </ul>
        </TableCard>
      ) : null}
    </div>
  );
}
