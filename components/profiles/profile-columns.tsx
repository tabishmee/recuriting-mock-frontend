"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ColumnHeader } from "@/components/data-table/column-header";
import { columnHelper, type DataTableColumn } from "@/components/data-table/features";
import { DataIssueChips } from "@/components/status/data-issue-chips";
import { ProfileStatusBadge } from "@/components/status/status-badges";
import { Badge } from "@/components/ui/badge";
import { PROFILE_NAME_COLUMN } from "@/config/profile-columns";
import type { ProfileColumn, ProfileRow } from "@/lib/types";
import { formatDate } from "@/lib/utils/format";
import { formatNumberValue, LIST_SEPARATOR, shortService, splitList } from "./profile-cell-values";
import { ProfileGorillaLink } from "./profile-gorilla-link";

const column = columnHelper<ProfileRow>();
const empty = <span className="text-ink-subtle">—</span>;

/** "+3" after the first item; the full list is in the tooltip so rows stay one line. */
function More({ count }: { count: number }) {
  return count > 0 ? <span className="shrink-0 text-xs text-ink-muted tabular-nums">+{count}</span> : null;
}

/** One chip and a count, never wrapping. */
function Chips({ values, format = (value: string) => value }: { values: string[]; format?: (value: string) => string }) {
  const [first, ...rest] = values;
  if (!first) return empty;
  return (
    <span className="inline-flex max-w-full items-center gap-1 align-middle" title={values.map(format).join("\n")}>
      <Badge tone="outline" className="block min-w-0 truncate">
        {format(first)}
      </Badge>
      <More count={rest.length} />
    </span>
  );
}

/** Plain text with a count, for lists of names, emails or numbers. */
function TextList({ values }: { values: string[] }) {
  const [first, ...rest] = values;
  if (!first) return empty;
  return (
    <span className="inline-flex max-w-full items-center gap-1 align-middle" title={values.join("\n")}>
      <span className="min-w-0 truncate">{first}</span>
      <More count={rest.length} />
    </span>
  );
}

/** Cell renderers for columns that need more than the generic one. */
const RENDERERS: Record<string, (row: ProfileRow) => ReactNode> = {
  status: (row) => <ProfileStatusBadge status={row.values.status ?? null} />,
  location: (row) => {
    const { city, state } = row.values;
    if (!city && !state) return empty;
    return (
      <span title={[city, state].filter(Boolean).join(", ")}>
        {city ? <span className="text-ink-muted">{city}, </span> : null}
        {state ?? <span className="text-ink-subtle">no state</span>}
      </span>
    );
  },
  services: (row) => <Chips values={row.services} />,
  owners: (row) => <TextList values={row.owners} />,
  dataIssues: (row) => <DataIssueChips issues={row.dataIssues} />,
  servicesPerformed: (row) => <Chips values={splitList(row.values.servicesPerformed)} format={shortService} />,
  employees: (row) => row.values.employees?.replace(/ Employees$/, "") ?? empty,
};

const CELL_CLASS: Record<string, string> = {
  credentialingEmail: "max-w-56 truncate text-ink-muted",
  businessPhone: "text-ink-muted",
  afterHoursPhone: "text-ink-muted",
};

function renderCell(definition: ProfileColumn, row: ProfileRow): ReactNode {
  const custom = RENDERERS[definition.key];
  if (custom) return custom(row);
  const value = row.values[definition.key] ?? null;
  if (!value) return empty;
  if (definition.kind === "number") return formatNumberValue(definition.key, value) ?? empty;
  if (definition.kind === "date") return <span className="tabular-nums">{formatDate(value)}</span>;
  // Lists and related rows come joined with "; ".
  if (value.includes(LIST_SEPARATOR)) {
    const items = splitList(value);
    return definition.kind === "facet" ? <Chips values={items} /> : <TextList values={items} />;
  }
  return <span title={value}>{value}</span>;
}

const cellClass = (definition: ProfileColumn) =>
  CELL_CLASS[definition.key] ?? (definition.kind === "number" || definition.kind === "date" ? "tabular-nums" : "max-w-60 truncate");

/** The fixed Profile column plus one column per catalog entry, all hideable. */
export function buildProfileColumns(catalog: ProfileColumn[]): DataTableColumn<ProfileRow>[] {
  const nameColumn = column.accessor("name", {
    id: PROFILE_NAME_COLUMN,
    header: ({ column: col }) => <ColumnHeader column={col} title="Profile" />,
    enableHiding: false,
    meta: { label: "Profile", cellClassName: "max-w-80" },
    cell: ({ row }) => (
      <span className="flex min-w-0 items-center gap-1">
        <Link href={`/profiles/${row.original.id}`} className="truncate font-medium text-ink hover:text-accent hover:underline" title={row.original.name}>
          {row.original.name}
        </Link>
        <ProfileGorillaLink variant="icon" profileId={row.original.id} profileName={row.original.name} />
      </span>
    ),
  });

  const catalogColumns = catalog
    .filter((definition) => definition.key !== PROFILE_NAME_COLUMN)
    .map((definition) =>
      column.accessor((row) => row.values[definition.key] ?? null, {
        id: definition.key,
        header: ({ column: col }) =>
          definition.sortable ? <ColumnHeader column={col} title={definition.label} /> : definition.label,
        enableSorting: definition.sortable,
        meta: {
          label: definition.label,
          section: definition.section,
          align: definition.kind === "number" ? "end" : undefined,
          cellClassName: cellClass(definition),
        },
        cell: ({ row }) => renderCell(definition, row.original),
      }),
    );

  return [nameColumn, ...catalogColumns] as DataTableColumn<ProfileRow>[];
}
