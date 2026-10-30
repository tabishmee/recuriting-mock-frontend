"use client";

import Link from "next/link";
import { ColumnHeader } from "@/components/data-table/column-header";
import { columnHelper } from "@/components/data-table/features";
import { DataIssueChips } from "@/components/status/data-issue-chips";
import { ProfileStatusBadge } from "@/components/status/status-badges";
import { Badge } from "@/components/ui/badge";
import type { ProfileListItem } from "@/lib/data/profiles";
import { formatNumber, formatRelative } from "@/lib/utils/format";

const column = columnHelper<ProfileListItem>();
const empty = <span className="text-ink-subtle">—</span>;

/** Compact, single-line list of services: two chips and a "+N" with the rest in the tooltip. */
function ServicesCell({ services }: { services: string[] }) {
  if (!services.length) return empty;
  const [first, second, ...rest] = services;
  return (
    <span className="inline-flex items-center gap-1" title={services.join(", ")}>
      <Badge tone="outline">{first}</Badge>
      {second ? <Badge tone="outline">{second}</Badge> : null}
      {rest.length ? <span className="text-xs text-ink-muted tabular-nums">+{rest.length}</span> : null}
    </span>
  );
}

export const PROFILE_COLUMNS = column.columns([
  column.accessor("profileName", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Profile" />,
    enableHiding: false,
    meta: { label: "Profile", cellClassName: "max-w-64" },
    cell: ({ row }) => (
      <span className="flex min-w-0 items-baseline gap-2">
        <Link
          href={`/profiles/${row.original.id}`}
          className="truncate font-medium text-ink hover:text-accent hover:underline"
          title={row.original.legalCompanyName}
        >
          {row.original.profileName}
        </Link>
        <span className="shrink-0 font-mono text-[11px] text-ink-subtle">{row.original.id}</span>
      </span>
    ),
  }),
  column.accessor("profileStatus", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Status" />,
    meta: { label: "Status" },
    cell: ({ getValue }) => <ProfileStatusBadge status={getValue()} />,
  }),
  column.accessor("state", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Location" />,
    meta: { label: "Location", cellClassName: "max-w-44 truncate" },
    cell: ({ row }) => {
      const { city, state } = row.original;
      if (!city && !state) return empty;
      return (
        <span title={[city, state].filter(Boolean).join(", ")}>
          {city ? <span className="text-ink-muted">{city}, </span> : null}
          {state ?? <span className="text-ink-subtle">no state</span>}
        </span>
      );
    },
  }),
  column.accessor("initialClient", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Initial client" />,
    meta: { label: "Initial client" },
    cell: ({ getValue }) => getValue() ?? empty,
  }),
  column.accessor("servicesPerformed", {
    header: "Services",
    enableSorting: false,
    meta: { label: "Services" },
    cell: ({ getValue }) => <ServicesCell services={getValue()} />,
  }),
  column.accessor("credentialingEmail", {
    header: "Email",
    enableSorting: false,
    meta: { label: "Email", cellClassName: "max-w-56 truncate text-ink-muted" },
    cell: ({ getValue }) => {
      const email = getValue();
      return email ? <span title={email}>{email}</span> : empty;
    },
  }),
  column.accessor("businessPhone", {
    header: "Phone",
    enableSorting: false,
    meta: { label: "Phone", cellClassName: "text-ink-muted" },
    cell: ({ getValue }) => getValue() ?? empty,
  }),
  column.accessor("numberOfEmployees", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Employees" />,
    meta: { label: "Employees", align: "end" },
    cell: ({ getValue }) => formatNumber(getValue()),
  }),
  column.accessor("yearFounded", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Founded" />,
    meta: { label: "Year founded", align: "end" },
    cell: ({ getValue }) => getValue() ?? empty,
  }),
  column.accessor("dataIssues", {
    header: "Data issues",
    enableSorting: false,
    meta: { label: "Data issues" },
    cell: ({ getValue }) => <DataIssueChips issues={getValue()} />,
  }),
  column.accessor("lastSyncedAt", {
    header: ({ column: col }) => <ColumnHeader column={col} title="Last synced" />,
    meta: { label: "Last synced", cellClassName: "text-ink-muted" },
    cell: ({ getValue }) => formatRelative(getValue()),
  }),
]);

export const PROFILE_DEFAULT_HIDDEN = ["businessPhone", "yearFounded", "lastSyncedAt"];
