"use client";

import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { useSharedUrlState } from "@/components/data-table/url-state-context";
import { AutoHeight } from "@/components/ui/auto-height";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import type { AdvancedFilter, ProfileColumn } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { FacetValueEditor } from "./facet-value-editor";
import { describeFilter, isComplete, newFilter, OPS_BY_KIND } from "./filter-utils";
import { DateRangeEditor, TextValueEditor } from "./value-editors";

type AdvancedFiltersSheetProps = { catalog: ProfileColumn[]; applied: AdvancedFilter[] };

const NEEDS_VALUE = new Set(["in", "contains", "notContains", "between"]);

function ValueEditor({ column, filter, onChange }: { column: ProfileColumn; filter: AdvancedFilter; onChange: (filter: AdvancedFilter) => void }) {
  if (!NEEDS_VALUE.has(filter.op)) return null;
  if (column.kind === "facet") return <FacetValueEditor filter={filter} onChange={onChange} />;
  if (column.kind === "date") return <DateRangeEditor filter={filter} onChange={onChange} />;
  return <TextValueEditor filter={filter} onChange={onChange} />;
}

/** Right-hand panel with a filter for every column. Changes apply together on "Apply". */
export function AdvancedFiltersSheet({ catalog, applied }: AdvancedFiltersSheetProps) {
  const { setParams } = useSharedUrlState();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Record<string, AdvancedFilter>>({});
  const [expanded, setExpanded] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const sections = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const groups = new Map<string, ProfileColumn[]>();
    for (const column of catalog) {
      if (!column.filterable || (needle && !`${column.label} ${column.section}`.toLowerCase().includes(needle))) continue;
      groups.set(column.section, [...(groups.get(column.section) ?? []), column]);
    }
    return [...groups];
  }, [catalog, query]);

  const ready = Object.values(draft).filter(isComplete);

  const openChange = (next: boolean) => {
    if (next) {
      setDraft(Object.fromEntries(applied.map((filter) => [filter.key, filter])));
      setExpanded(null);
      setQuery("");
    }
    setOpen(next);
  };

  const update = (filter: AdvancedFilter) => setDraft((current) => ({ ...current, [filter.key]: filter }));
  const changeOp = (column: ProfileColumn, op: AdvancedFilter["op"]) => {
    const current = draft[column.key] ?? newFilter(column);
    const keepText = ["contains", "notContains"].includes(op) && ["contains", "notContains"].includes(current.op);
    update({ ...current, op, values: keepText ? current.values : [] });
  };

  const apply = () => {
    setParams({ filters: ready.length ? JSON.stringify(ready) : null });
    setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={openChange}>
      <SheetTrigger asChild>
        <Button variant={applied.length ? "accent" : "secondary"} size="sm">
          <SlidersHorizontal /> Advanced filters
          {applied.length ? <span className="rounded bg-accent-foreground/20 px-1.5 tabular-nums">{applied.length}</span> : null}
        </Button>
      </SheetTrigger>
      <SheetContent
        title="Advanced filters"
        description="Filter on any column. All filters must match."
        className="max-w-lg"
        footer={
          <>
            <Button variant="ghost" className="mr-auto" onClick={() => setDraft({})} disabled={!Object.keys(draft).length}>
              Clear all
            </Button>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={apply}>
              Apply{ready.length ? ` (${ready.length})` : ""}
            </Button>
          </>
        }
      >
        <div className="relative mb-4">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-subtle" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a column" aria-label="Find a column" className="pl-9" />
        </div>
        {sections.length === 0 ? <p className="py-8 text-center text-sm text-ink-muted">No columns match “{query}”.</p> : null}
        <div className="flex flex-col gap-5">
          {sections.map(([section, columns]) => (
            <section key={section}>
              <h3 className="mb-1.5 text-[11px] font-semibold tracking-wide text-ink-subtle uppercase">{section}</h3>
              <ul className="divide-y divide-border rounded-lg border border-border">
                {columns.map((column) => {
                  const filter = draft[column.key];
                  const active = filter ? isComplete(filter) : false;
                  const isOpen = expanded === column.key;
                  return (
                    <li key={column.key}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setExpanded(isOpen ? null : column.key)}
                        className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm hover:bg-surface-muted"
                      >
                        <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", active ? "bg-accent" : "bg-transparent")} />
                        <span className="min-w-0 flex-1 truncate font-medium text-ink">{column.label}</span>
                        {active && filter ? <span className="max-w-40 truncate text-xs text-accent">{describeFilter(filter)}</span> : null}
                        <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-ink-subtle transition-transform duration-200", isOpen && "rotate-180")} />
                      </button>
                      <AutoHeight>
                        {isOpen ? (
                          <div className="flex flex-col gap-3 px-3 pb-3">
                            <SegmentedControl
                              aria-label={`${column.label} condition`}
                              size="sm"
                              className="self-start"
                              options={OPS_BY_KIND[column.kind]}
                              value={(filter ?? newFilter(column)).op}
                              onValueChange={(op) => changeOp(column, op)}
                            />
                            <ValueEditor column={column} filter={filter ?? newFilter(column)} onChange={update} />
                          </div>
                        ) : null}
                      </AutoHeight>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
