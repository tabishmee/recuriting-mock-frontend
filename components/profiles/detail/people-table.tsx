"use client";

import { Search, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ownersFirst } from "@/lib/profiles/detail";
import type { ProfileDetail } from "@/lib/types";
import { Chips, DateCell, Dash, EmailLink, EmptyState, FileName, LongText, PhoneLink, StatusBadge } from "./cells";
import { RecordTable, type Detail, type RowView } from "./record-rows";
import { TableCard, type Column } from "./record-table";

type Person = ProfileDetail["personnel"][number];

const ROLE_TONE: Record<string, BadgeTone> = { Owner: "accent", Employee: "neutral", Sub: "outline" };
const PAGE = 25;
const FILTER_FROM = 15;

const columns = (today: string): Column<Person>[] => [
  { id: "name", header: "Name", cell: (row) => <span className="font-medium">{row.name ?? "Name not on file"}</span>, className: "max-w-64" },
  {
    id: "role",
    header: "Role",
    value: (row) => row.role,
    cell: (row) => (row.role ? <Badge tone={ROLE_TONE[row.role] ?? "outline"}>{row.role}</Badge> : <Dash />),
  },
  { id: "email", header: "Email", value: (row) => row.email, cell: (row) => <EmailLink email={row.email} className="max-w-56" /> },
  { id: "phone", header: "Phone", value: (row) => row.phone, cell: (row) => <PhoneLink phone={row.phone} /> },
  {
    id: "bgc",
    header: "Background check",
    value: (row) => row.bgcStatus,
    cell: (row) => (
      <span className="inline-flex items-center gap-2">
        <StatusBadge status={row.bgcStatus} title={row.bgcResults ?? undefined} />
        {row.bgcCompany ? <span className="text-xs text-ink-muted">{row.bgcCompany}</span> : null}
      </span>
    ),
  },
  {
    id: "completed",
    header: "Completed",
    value: (row) => row.bgcCompletedOn ?? row.bgcOrderedOn,
    cell: (row) =>
      row.bgcCompletedOn || !row.bgcOrderedOn ? <DateCell date={row.bgcCompletedOn} /> : <span className="text-ink-muted">Ordered <DateCell date={row.bgcOrderedOn} /></span>,
  },
  { id: "expires", header: "Expires", value: (row) => row.bgcExpiresOn, cell: (row) => <DateCell date={row.bgcExpiresOn} today={today} /> },
];

const C = "Contact";
const B = "Background check";

// Results are usually the report's file name.
const isFile = (value: string) => /\.(pdf|docx?|png|jpe?g)$/i.test(value.trim());

const personView = (today: string): RowView<Person> => ({
  title: (row) => row.name ?? "Name not on file",
  subtitle: (row) => (row.bgcCompany ? `Background check by ${row.bgcCompany}` : null),
  badges: (row) => (
    <>
      {row.role ? <Badge tone={ROLE_TONE[row.role] ?? "outline"}>{row.role}</Badge> : null}
      {row.bgcStatus ? <StatusBadge status={row.bgcStatus} /> : null}
    </>
  ),
  details: (row) => {
    // First / last name only add something when they differ from the name in the title.
    const split = [row.firstName, row.lastName].filter(Boolean).join(" ");
    const names: Detail[] =
      row.name && split && split.toLowerCase() === row.name.toLowerCase()
        ? []
        : [
            { group: C, label: "First name", value: row.firstName },
            { group: C, label: "Last name", value: row.lastName },
          ];
    return [
      ...names,
      { group: C, label: "Email", value: row.email ? <EmailLink email={row.email} className="max-w-full" /> : null },
      { group: C, label: "Phone", value: row.phone ? <PhoneLink phone={row.phone} /> : null },
      { group: B, label: "Ordered", value: row.bgcOrderedOn ? <DateCell date={row.bgcOrderedOn} /> : null },
      { group: B, label: "Completed", value: row.bgcCompletedOn ? <DateCell date={row.bgcCompletedOn} /> : null },
      { group: B, label: "Expires", value: row.bgcExpiresOn ? <DateCell date={row.bgcExpiresOn} today={today} /> : null },
      { group: B, label: "Adjudication code", value: row.bgcAdjudicationCode },
      { group: B, label: "Packages", value: row.bgcPackages.length ? <Chips values={row.bgcPackages} /> : null, wide: true },
      {
        group: B,
        label: "Results",
        value: row.bgcResults ? isFile(row.bgcResults) ? <FileName name={row.bgcResults} full /> : <LongText value={row.bgcResults} /> : null,
        wide: true,
      },
    ];
  },
});

/** Owners & personnel: owners first; search, role filter and paging once the list is long. */
export function PeopleTable({ people, today }: { people: Person[]; today: string }) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("all");
  const [showAll, setShowAll] = useState(false);
  const sorted = useMemo(() => ownersFirst(people), [people]);

  const roles = useMemo(() => {
    const counts = new Map<string, number>();
    for (const person of people) counts.set(person.role ?? "None", (counts.get(person.role ?? "None") ?? 0) + 1);
    const order = ["Owner", "Employee", "Sub"];
    return [...counts].sort(([a], [b]) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
  }, [people]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return sorted.filter(
      (person) =>
        (role === "all" || (person.role ?? "None") === role) &&
        (!needle || [person.name, person.email, person.phone, person.bgcStatus].some((value) => value?.toLowerCase().includes(needle))),
    );
  }, [sorted, query, role]);

  const filterable = people.length > FILTER_FROM;
  const shown = showAll ? filtered : filtered.slice(0, PAGE);

  return (
    <TableCard
      title="Owners & personnel"
      icon={Users}
      count={people.length}
      description="Owners are listed first. Click a person to see every detail."
      actions={
        filterable ? (
          <>
            <SegmentedControl
              aria-label="Filter by role"
              size="sm"
              value={role}
              onValueChange={setRole}
              options={[
                { value: "all", label: `All ${people.length}` },
                ...roles.map(([name, count]) => ({ value: name, label: `${name} ${count}` })),
              ]}
            />
            <div className="relative w-full sm:w-56">
              <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-subtle" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search people" aria-label="Search people" className="h-8 pl-9" />
            </div>
          </>
        ) : null
      }
    >
      {people.length === 0 ? (
        <EmptyState icon={Users} title="No owners or personnel on file" description="Nothing in the Owners & Personnel table for this profile." />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Search} title="No one matches" description="Try another name, email or role." />
      ) : (
        <>
          <RecordTable rows={shown} columns={columns(today)} label="Owners and personnel" view={personView(today)} />
          {filtered.length > PAGE ? (
            <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-2.5 text-xs text-ink-muted">
              <span className="tabular-nums">
                Showing {shown.length.toLocaleString("en-US")} of {filtered.length.toLocaleString("en-US")}
              </span>
              <Button variant="ghost" size="sm" onClick={() => setShowAll((current) => !current)}>
                {showAll ? "Show fewer" : `Show all ${filtered.length.toLocaleString("en-US")}`}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </TableCard>
  );
}
