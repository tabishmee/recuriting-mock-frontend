"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ColumnHeader } from "@/components/data-table/column-header";
import { columnHelper, type DataTableColumn } from "@/components/data-table/features";
import { DataIssueChips } from "@/components/status/data-issue-chips";
import { ProfileStatusBadge } from "@/components/status/status-badges";
import { Badge } from "@/components/ui/badge";
import type { ProfileColumn, ProfileRow } from "@/lib/types";
import { formatDate } from "@/lib/utils/format";
import { ProfileGorillaLink } from "./profile-gorilla-link";

const column = columnHelper<ProfileRow>();
const empty = <span className="text-ink-subtle">—</span>;

/** The quick-view columns until a user picks their own (max 6, plus Profile). */
export const PROFILE_DEFAULT_COLUMNS = [
  "profileStatus",
  "location",
  "initialClientOnBoardingInformation",
  "services",
  "primaryCredentialingContactEmailCompanyInformation",
  "dataIssues",
];
export const PROFILE_MAX_COLUMNS = 6;

function Chips({ values, format = (value: string) => value }: { values: string[]; format?: (value: string) => string }) {
  if (!values.length) return empty;
  const [first, second, ...rest] = values;
  return (
    <span className="inline-flex items-center gap-1" title={values.join(", ")}>
      <Badge tone="outline">{format(first!)}</Badge>
      {second ? <Badge tone="outline">{format(second)}</Badge> : null}
      {rest.length ? <span className="text-xs text-ink-muted tabular-nums">+{rest.length}</span> : null}
    </span>
  );
}

const split = (value: string | null, separator: string) =>
  value ? value.split(separator).map((item) => item.trim()).filter(Boolean) : [];
const text = (value: string | null) => (value ? <span title={value}>{value}</span> : empty);
const shortService = (value: string) => value.replace(/^Contractor - /, "").replace(/^Single Trade - /, "");

const COMMA_LISTS = new Set([
  "activeClientsOnBoardingInformation",
  "additionalProgramsSelected",
  "softwarePlatformsUsed",
  "certificationTypesSubmitted",
  "licenseTypesSubmitted",
  "areasOfNeed",
  "notInterestedIn",
]);

/** Cell renderers for columns that need more than plain text. */
const RENDERERS: Record<string, (row: ProfileRow) => ReactNode> = {
  profileStatus: (row) => <ProfileStatusBadge status={row.values.profileStatus ?? null} />,
  location: (row) => {
    const city = row.values.cityPhysicalBusinessLocationAddress;
    const state = row.values.stateProvincePhysicalBusinessLocationAddress;
    if (!city && !state) return empty;
    return (
      <span title={[city, state].filter(Boolean).join(", ")}>
        {city ? <span className="text-ink-muted">{city}, </span> : null}
        {state ?? <span className="text-ink-subtle">no state</span>}
      </span>
    );
  },
  services: (row) => <Chips values={row.services} />,
  owners: (row) => <Chips values={row.owners} />,
  dataIssues: (row) => <DataIssueChips issues={row.dataIssues} />,
  servicesPerformedServicesPerformed: (row) => <Chips values={split(row.values.servicesPerformedServicesPerformed ?? null, ";")} format={shortService} />,
  numberOfEmployeesCompanyInformation: (row) => row.values.numberOfEmployeesCompanyInformation?.replace(/ Employees$/, "") ?? empty,
};

const CELL_CLASS: Record<string, string> = {
  primaryCredentialingContactEmailCompanyInformation: "max-w-56 truncate text-ink-muted",
  businessPhoneNumberCompanyInformation: "whitespace-nowrap text-ink-muted",
  numberOfEmployeesCompanyInformation: "whitespace-nowrap",
};

function renderCell(definition: ProfileColumn, row: ProfileRow): ReactNode {
  const custom = RENDERERS[definition.key];
  if (custom) return custom(row);
  const value = row.values[definition.key] ?? null;
  if (COMMA_LISTS.has(definition.key)) return <Chips values={split(value, ",")} />;
  if (definition.kind === "date") return value ? formatDate(value) : empty;
  return text(value);
}

/** The fixed Profile column plus one column per catalog entry, all hideable. */
export function buildProfileColumns(catalog: ProfileColumn[]): DataTableColumn<ProfileRow>[] {
  const nameColumn = column.accessor("name", {
    id: "profileName",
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
    .filter((definition) => definition.key !== "profileName")
    .map((definition) =>
      column.accessor((row) => row.values[definition.key] ?? null, {
        id: definition.key,
        header: ({ column: col }) =>
          definition.sortable ? <ColumnHeader column={col} title={definition.label} /> : definition.label,
        enableSorting: definition.sortable,
        meta: {
          label: definition.label,
          section: definition.section,
          cellClassName: CELL_CLASS[definition.key] ?? "max-w-60 truncate",
        },
        cell: ({ row }) => renderCell(definition, row.original),
      }),
    );

  return [nameColumn, ...catalogColumns] as DataTableColumn<ProfileRow>[];
}
