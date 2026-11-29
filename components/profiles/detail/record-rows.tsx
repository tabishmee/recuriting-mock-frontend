"use client";

import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils/cn";
import { HIDE_WHEN_EMPTY } from "../profile-values";
import { Copies, FlagDot } from "./cells";
import { EmptyFieldsScope, EmptyFieldsSwitch } from "./field-visibility";
import { visibleColumns, type Column, type RelatedRow } from "./record-table";

/** One field in a row's detail modal; `group` sections the modal, `wide` takes the full width. */
export type Detail = { label: string; value: ReactNode; group: string; wide?: boolean };

/** What the detail modal shows for a row: a title, a quiet subtitle, status badges and every field. */
export type RowView<T> = {
  title: (row: T) => string;
  subtitle?: (row: T) => string | null;
  badges?: (row: T) => ReactNode;
  details: (row: T) => Detail[];
};

const blank = (value: ReactNode) => value === null || value === undefined || value === "" || value === false;
const MISSING = <span className="text-xs font-medium text-possible">Missing</span>;

/** Status badges above the sections. */
function Summary({ badges }: { badges: ReactNode }) {
  if (!badges) return null;
  return <div className="mb-5 flex flex-wrap items-center gap-1.5">{badges}</div>;
}

/** Every field of a row, grouped into sections; empty fields follow the "Show empty fields" switch. */
function RowDetails({ row, details }: { row: RelatedRow; details: Detail[] }) {
  const groups = [...new Set(details.map((detail) => detail.group))];
  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => {
        const items = details.filter((detail) => detail.group === group);
        const filled = items.some((item) => !blank(item.value));
        return (
          <section key={group} className={cn(!filled && HIDE_WHEN_EMPTY)}>
            <h3 className="mb-2.5 flex items-center gap-3 text-xs font-semibold tracking-wide text-ink-subtle uppercase">
              {group}
              <span aria-hidden className="h-px flex-1 bg-border" />
            </h3>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
              {items.map((item) => {
                const empty = blank(item.value);
                return (
                  <div
                    key={item.label}
                    className={cn("min-w-0 rounded-md py-1", item.wide && "sm:col-span-2", empty && cn(HIDE_WHEN_EMPTY, "-mx-2 bg-possible-soft/45 px-2"))}
                  >
                    <dt className="text-xs text-ink-muted">{item.label}</dt>
                    <dd className="mt-0.5 text-sm break-words text-ink">{empty ? MISSING : item.value}</dd>
                  </div>
                );
              })}
            </dl>
          </section>
        );
      })}
      {row.flagged.length ? (
        <section>
          <h3 className="mb-2.5 flex items-center gap-3 text-xs font-semibold tracking-wide text-possible uppercase">
            Needs attention
            <span aria-hidden className="h-px flex-1 bg-border" />
          </h3>
          <ul className="flex flex-col gap-1.5 text-sm">
            {row.flagged.map((flag) => (
              <li key={flag.field} className="flex flex-wrap items-center gap-1.5 text-ink-muted">
                <span aria-hidden className="size-1.5 rounded-full bg-possible" />
                {flag.label}: <code className="rounded bg-surface-sunken px-1 font-mono text-xs text-ink">{flag.raw}</code>
                <span className="text-possible">{flag.problem}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {row.copies > 1 ? <p className="text-xs text-ink-subtle">Zoho has {row.copies} identical copies of this row; it is shown once.</p> : null}
    </div>
  );
}

/**
 * Single-line rows; the first column also shows copies (×N) and a flag dot. With `view`, clicking a row opens
 * a modal with every field, and Previous / Next (or the arrow keys) step through the rows without closing it.
 */
export function RecordTable<T extends RelatedRow>({ rows, columns, label, view }: { rows: T[]; columns: Column<T>[]; label: string; view?: RowView<T> }) {
  const shown = visibleColumns(columns, rows);
  const [open, setOpen] = useState(false);
  // Kept after closing, so the modal still has its content while it animates out.
  const [index, setIndex] = useState(0);
  const current = rows[Math.min(index, rows.length - 1)];

  const show = (at: number) => {
    setIndex(at);
    setOpen(true);
  };
  // A click on a link or button inside the row (email, phone, file) does its own thing.
  const onRowClick = (event: MouseEvent, at: number) => {
    if (!view || (event.target as HTMLElement).closest("a,button,input,[role=button]")) return;
    show(at);
  };
  const step = (delta: number) => setIndex((at) => Math.min(rows.length - 1, Math.max(0, at + delta)));
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  };

  return (
    <>
      <Table aria-label={label}>
        <TableHeader>
          <TableRow className="h-9 hover:bg-transparent">
            {shown.map((column) => (
              <TableHead key={column.id} className={cn("h-9", column.className)}>
                {column.header}
              </TableHead>
            ))}
            {view ? <TableHead className="h-9 w-12" aria-label="Details" /> : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, at) => (
            <TableRow
              key={row.id}
              onClick={(event) => onRowClick(event, at)}
              className={cn("group/row h-10", view ? "cursor-pointer hover:bg-accent-soft/40" : "hover:bg-surface-muted")}
            >
              {shown.map((column, columnIndex) => (
                <TableCell key={column.id} className={cn("whitespace-nowrap", column.className)}>
                  {columnIndex === 0 ? (
                    <span className="inline-flex max-w-full items-center">
                      <span className="min-w-0 truncate">{column.cell(row)}</span>
                      <Copies copies={row.copies} />
                      <FlagDot flags={row.flagged} />
                    </span>
                  ) : (
                    column.cell(row)
                  )}
                </TableCell>
              ))}
              {view ? (
                <TableCell className="w-12 pr-3 text-right">
                  <button
                    type="button"
                    onClick={() => show(at)}
                    aria-label={`View details: ${view.title(row)}`}
                    title="View details"
                    className="grid size-7 place-items-center rounded-md text-ink-subtle opacity-60 transition-[opacity,background-color,color] duration-150 group-hover/row:bg-surface group-hover/row:text-accent group-hover/row:opacity-100 hover:bg-accent-soft focus-visible:opacity-100"
                  >
                    <Maximize2 aria-hidden className="size-3.5" />
                  </button>
                </TableCell>
              ) : null}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {view && current ? (
        <RowDialog view={view} row={current} open={open} onOpenChange={setOpen} position={{ index, total: rows.length }} step={step} onKeyDown={onKeyDown} />
      ) : null}
    </>
  );
}

function RowDialog<T extends RelatedRow>({
  view,
  row,
  open,
  onOpenChange,
  position,
  step,
  onKeyDown,
}: {
  view: RowView<T>;
  row: T;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  position: { index: number; total: number };
  step: (delta: number) => void;
  onKeyDown: (event: KeyboardEvent) => void;
}) {
  const details = view.details(row);
  // The switch only appears when this row has something to reveal.
  const hasEmpty = details.some((detail) => blank(detail.value));
  const paged = position.total > 1;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-2xl"
        title={view.title(row)}
        description={view.subtitle?.(row) ?? undefined}
        onKeyDown={onKeyDown}
        footer={
          hasEmpty || paged ? (
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              {hasEmpty ? <EmptyFieldsSwitch /> : <span />}
              {paged ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-ink-muted tabular-nums">
                    {position.index + 1} of {position.total}
                  </span>
                  <Button variant="secondary" size="icon-sm" aria-label="Previous" disabled={position.index === 0} onClick={() => step(-1)}>
                    <ChevronLeft />
                  </Button>
                  <Button variant="secondary" size="icon-sm" aria-label="Next" disabled={position.index >= position.total - 1} onClick={() => step(1)}>
                    <ChevronRight />
                  </Button>
                </div>
              ) : null}
            </div>
          ) : undefined
        }
      >
        <EmptyFieldsScope>
          <Summary badges={view.badges?.(row)} />
          <RowDetails row={row} details={details} />
        </EmptyFieldsScope>
      </DialogContent>
    </Dialog>
  );
}
