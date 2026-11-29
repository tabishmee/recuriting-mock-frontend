"use client";

import { X } from "lucide-react";
import { useSharedUrlState } from "@/components/data-table/url-state-context";
import type { AdvancedFilter, ProfileColumn } from "@/lib/types";
import { describeFilter } from "./filter-utils";

type ActiveFilterChipsProps = { catalog: ProfileColumn[]; applied: AdvancedFilter[] };

/** The applied advanced filters, each removable in one click. */
export function ActiveFilterChips({ catalog, applied }: ActiveFilterChipsProps) {
  const { setParams } = useSharedUrlState();
  if (!applied.length) return null;

  const columns = new Map(catalog.map((column) => [column.key, column]));
  const labelOf = (key: string) => columns.get(key)?.label ?? key;
  const save = (filters: AdvancedFilter[]) => setParams({ filters: filters.length ? JSON.stringify(filters) : null });

  return (
    <div className="flex flex-wrap items-center gap-1.5 border-b border-border bg-surface-muted px-4 py-2">
      <span className="mr-1 text-xs text-ink-muted">Filtered by</span>
      {applied.map((filter, index) => (
        <span
          key={`${filter.key}-${index}`}
          className="inline-flex max-w-80 items-center gap-1 rounded-full border border-accent/30 bg-accent-soft py-0.5 pr-1 pl-2.5 text-xs text-ink"
        >
          <span className="truncate">
            <span className="font-medium">
              {labelOf(filter.key)}
              {filter.op === "between" ? ":" : ""}
            </span>{" "}
            {describeFilter(filter, columns.get(filter.key)?.kind)}
          </span>
          <button
            type="button"
            onClick={() => save(applied.filter((_, current) => current !== index))}
            aria-label={`Remove filter on ${labelOf(filter.key)}`}
            className="grid size-4 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-accent/15 hover:text-ink"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <button type="button" onClick={() => save([])} className="ml-1 text-xs font-medium text-accent hover:underline">
        Clear all
      </button>
    </div>
  );
}
