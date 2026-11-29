"use client";

import { Handshake } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { statusTone } from "@/lib/profiles/detail";
import type { ProfileDetail } from "@/lib/types";
import { Chips, Contact, Dash, EmailLink, EmptyState, PhoneLink, StatusBadge, YesNo } from "./cells";
import { RecordTable, type RowView } from "./record-rows";
import { TableCard, type Column } from "./record-table";

type Program = ProfileDetail["clientSections"][number];

const issueCount = (row: Program) => row.complianceIssueCount ?? row.complianceIssues.length;

const columns: Column<Program>[] = [
  { id: "program", header: "Program", cell: (row) => <span className="font-medium">{row.program ?? "Program not on file"}</span>, className: "max-w-64" },
  { id: "status", header: "Compliance", value: (row) => row.complianceStatus, cell: (row) => <StatusBadge status={row.complianceStatus} /> },
  {
    id: "issues",
    header: "Issues",
    value: (row) => issueCount(row) || null,
    cell: (row) => {
      const count = issueCount(row);
      return count ? <span className="text-xs font-medium text-danger tabular-nums">{count} {count === 1 ? "issue" : "issues"}</span> : <Dash />;
    },
  },
  { id: "vendor", header: "Vendor type", value: (row) => row.vendorType, cell: (row) => row.vendorType ?? <Dash /> },
  { id: "poc", header: "Point of contact", value: (row) => row.pocName ?? row.pocEmail ?? row.pocPhone, cell: (row) => <Contact name={row.pocName} email={row.pocEmail} phone={row.pocPhone} /> },
  { id: "managed", header: "PreQual managed", value: (row) => row.prequalManaged, cell: (row) => <YesNo value={row.prequalManaged} /> },
];

const view: RowView<Program> = {
  title: (row) => row.program ?? "Client program",
  subtitle: (row) => row.vendorType,
  badges: (row) => (
    <>
      {row.complianceStatus ? <StatusBadge status={row.complianceStatus} /> : null}
      {issueCount(row) ? <Badge tone="danger">{issueCount(row)} {issueCount(row) === 1 ? "issue" : "issues"}</Badge> : null}
    </>
  ),
  details: (row) => [
    {
      group: "Compliance",
      label: issueCount(row) ? `Issues (${issueCount(row)})` : "Issues",
      wide: true,
      value: row.complianceIssues.length ? (
        <ul className="flex flex-col gap-1">
          {row.complianceIssues.map((issue) => (
            <li key={issue} className="flex items-start gap-2">
              <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-danger" />
              {issue}
            </li>
          ))}
        </ul>
      ) : null,
    },
    { group: "Program", label: "Vendor type", value: row.vendorType },
    { group: "Program", label: "Unique ID", value: row.uniqueId ? <span className="font-mono text-xs">{row.uniqueId}</span> : null },
    { group: "Program", label: "PreQual managed", value: row.prequalManaged === null ? null : <YesNo value={row.prequalManaged} /> },
    { group: "Program", label: "Service categories", value: row.serviceCategories.length ? <Chips values={row.serviceCategories} /> : null, wide: true },
    { group: "Point of contact", label: "Name", value: row.pocName },
    { group: "Point of contact", label: "Phone", value: row.pocPhone ? <PhoneLink phone={row.pocPhone} /> : null },
    { group: "Point of contact", label: "Email", value: row.pocEmail ? <EmailLink email={row.pocEmail} className="max-w-full" /> : null, wide: true },
    { group: "Alternate contact", label: "Name", value: row.altPocName },
    { group: "Alternate contact", label: "Phone", value: row.altPocPhone ? <PhoneLink phone={row.altPocPhone} /> : null },
    { group: "Alternate contact", label: "Email", value: row.altPocEmail ? <EmailLink email={row.altPocEmail} className="max-w-full" /> : null, wide: true },
  ],
};

/** Client sections: compliance per client program; a row expands to show every field, issues included. */
export function ClientProgramsTab({ programs }: { programs: Program[] }) {
  const statuses = new Map<string, number>();
  for (const program of programs) {
    const status = program.complianceStatus ?? "No status";
    statuses.set(status, (statuses.get(status) ?? 0) + 1);
  }
  return (
    <TableCard
      title="Client programs"
      icon={Handshake}
      count={programs.length}
      description="Compliance for each client program. Click a row for every detail."
      actions={
        programs.length ? (
          <span className="flex flex-wrap gap-1.5">
            {[...statuses].map(([status, count]) => (
              <Badge key={status} tone={status === "No status" ? "outline" : statusTone(status)}>
                {status} <span className="opacity-70">{count}</span>
              </Badge>
            ))}
          </span>
        ) : null
      }
    >
      {programs.length ? (
        <RecordTable rows={programs} columns={columns} label="Client programs" view={view} />
      ) : (
        <EmptyState icon={Handshake} title="No client programs" description="Nothing in the Client sections table for this profile." />
      )}
    </TableCard>
  );
}
