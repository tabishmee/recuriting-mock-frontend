"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Fragment, useState } from "react";
import type { SyncTableDetail } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";

/** Database tables in the order the app presents them. */
const TABLE_ORDER = [
  "profiles",
  "profile_personnel",
  "profile_licenses",
  "profile_certifications",
  "profile_client_sections",
  "profile_fortified_personnel",
  "profile_coi_requests",
  "profile_icu_uploads",
];

const SAMPLES_SHOWN = 3;
const position = (table: string) => (TABLE_ORDER.includes(table) ? TABLE_ORDER.indexOf(table) : TABLE_ORDER.length);
const humanize = (column: string) => column.replace(/_/g, " ").replace(/^./, (letter) => letter.toUpperCase());
const sum = (values: Record<string, number>) => Object.values(values).reduce((total, value) => total + value, 0);

/** A count, or a dash when there is nothing (or a preview never wrote it). */
function Count({ value, tone }: { value: number | undefined; tone?: string }) {
  return value ? <span className={tone}>{formatNumber(value)}</span> : <span className="text-ink-subtle">—</span>;
}

const hasExtras = (detail: SyncTableDetail) =>
  detail.empty > 0 || detail.duplicates > 0 || detail.orphans.length > 0 || sum(detail.issues) > 0;

/** Placeholders, duplicates, orphans and flagged values for one table. */
function Extras({ detail }: { detail: SyncTableDetail }) {
  const facts = [
    detail.empty ? `${formatNumber(detail.empty)} empty placeholder rows dropped` : null,
    detail.duplicates ? `${formatNumber(detail.duplicates)} duplicates merged` : null,
    detail.unchanged ? `${formatNumber(detail.unchanged)} unchanged` : null,
    detail.orphans.length ? `${formatNumber(detail.orphans.length)} rows point at no profile` : null,
  ].filter(Boolean);
  const issues = Object.entries(detail.issues).sort((a, b) => b[1] - a[1]);
  return (
    <div className="flex flex-col gap-1.5 px-3 pt-1 pb-3 text-xs text-ink-muted">
      {facts.length ? <p>{facts.join(" · ")}</p> : null}
      {issues.length ? (
        <p>
          <span className="font-medium text-possible">Flagged:</span>{" "}
          {issues.map(([column, value]) => `${humanize(column)} ${formatNumber(value)}`).join(" · ")}
        </p>
      ) : null}
      {detail.issueSamples.length ? (
        <ul className="flex flex-col gap-0.5">
          {detail.issueSamples.slice(0, SAMPLES_SHOWN).map((sample, index) => (
            <li key={`${sample.profileId}-${sample.column}-${index}`} className="truncate" title={`${sample.raw} (${sample.problem})`}>
              <Link href={`/profiles/${sample.profileId}`} className="text-accent hover:underline">
                {humanize(sample.column)}
              </Link>{" "}
              <span className="font-mono text-ink">“{sample.raw}”</span> · {sample.problem}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** One line per synced table; extras open under the row. */
export function SyncTableBreakdown({ tables, preview }: { tables: Record<string, SyncTableDetail>; preview: boolean }) {
  const [open, setOpen] = useState<string | null>(null);
  const rows = Object.entries(tables).sort(([a], [b]) => position(a) - position(b));
  const heads = ["Fetched", "Rows", ...(preview ? [] : ["New", "Updated", "Deleted"]), "Flagged"];

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-xs">
        <thead className="bg-surface-muted text-ink-muted">
          <tr>
            <th scope="col" className="py-2 pl-3 text-left font-medium">
              Table
            </th>
            {heads.map((head) => (
              <th key={head} scope="col" className="px-2 py-2 text-right font-medium last:pr-3">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map(([table, detail]) => {
            const expandable = hasExtras(detail);
            const isOpen = open === table;
            const flagged = sum(detail.issues);
            return (
              <Fragment key={table}>
                <tr
                  className={cn("whitespace-nowrap tabular-nums", expandable && "cursor-pointer hover:bg-surface-muted")}
                  onClick={expandable ? () => setOpen(isOpen ? null : table) : undefined}
                >
                  <th scope="row" className="max-w-40 py-2 pl-3 text-left font-medium text-ink">
                    {expandable ? (
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-label={`${isOpen ? "Hide" : "Show"} details for ${detail.label}`}
                        className="-ml-1 flex max-w-full items-center gap-1 rounded"
                      >
                        <ChevronRight aria-hidden className={cn("size-3.5 shrink-0 text-ink-subtle transition-transform", isOpen && "rotate-90")} />
                        <span className="truncate">{detail.label}</span>
                      </button>
                    ) : (
                      <span className="block truncate pl-3.5">{detail.label}</span>
                    )}
                  </th>
                  <td className="px-2 py-2 text-right text-ink-muted">
                    <Count value={detail.fetched} />
                  </td>
                  <td className="px-2 py-2 text-right font-medium text-ink">
                    <Count value={detail.rows} />
                  </td>
                  {preview ? null : (
                    <>
                      <td className="px-2 py-2 text-right">
                        <Count value={detail.created} tone="text-strong" />
                      </td>
                      <td className="px-2 py-2 text-right">
                        <Count value={detail.updated} tone="text-accent" />
                      </td>
                      <td className="px-2 py-2 text-right">
                        <Count value={detail.deleted} tone="text-danger" />
                      </td>
                    </>
                  )}
                  <td className="py-2 pr-3 pl-2 text-right">
                    <Count value={flagged} tone="text-possible" />
                  </td>
                </tr>
                {isOpen ? (
                  <tr className="bg-surface-muted">
                    <td colSpan={heads.length + 1}>
                      <Extras detail={detail} />
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
