"use client";

import { Search } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { CheckboxMark } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { loadProfileColumnOptionsAction } from "@/lib/actions/profiles";
import { EMPTY_FILTER_VALUE } from "@/lib/schemas/profile-api";
import type { AdvancedFilter, ColumnOptions } from "@/lib/types";
import { valueLabel } from "./filter-utils";
import { Spinner } from "@/components/ui/spinner";

const DEBOUNCE_MS = 250;

type FacetValueEditorProps = { filter: AdvancedFilter; onChange: (filter: AdvancedFilter) => void };

/** Checkbox list of a column's values with profile counts, loaded when the column is opened. */
export function FacetValueEditor({ filter, onChange }: FacetValueEditorProps) {
  const [search, setSearch] = useState("");
  const [result, setResult] = useState<ColumnOptions | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const timer = setTimeout(() => {
      startTransition(async () => {
        const response = await loadProfileColumnOptionsAction({ key: filter.key, search: search.trim() || undefined });
        if (response.ok) {
          setResult(response.data);
          setError(null);
        } else {
          setError(response.error);
        }
      });
    }, search ? DEBOUNCE_MS : 0);
    return () => clearTimeout(timer);
  }, [filter.key, search]);

  const toggle = (value: string) =>
    onChange({
      ...filter,
      values: filter.values.includes(value) ? filter.values.filter((item) => item !== value) : [...filter.values, value],
    });

  const options = [
    ...(result && result.empty > 0 && !search ? [{ value: EMPTY_FILTER_VALUE, count: result.empty }] : []),
    ...(result?.options ?? []),
  ];

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-ink-subtle" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search values"
          aria-label="Search values"
          className="h-8 pr-8 pl-8 text-sm"
        />
        {pending ? (
          <span className="absolute top-1/2 right-2.5 -translate-y-1/2 text-ink-subtle">
            <Spinner label="Loading values" />
          </span>
        ) : null}
      </div>
      {error ? <p className="text-xs text-danger">{error}</p> : null}
      <ul role="listbox" aria-multiselectable aria-label="Values" className="max-h-56 overflow-y-auto rounded-md border border-border p-1">
        {!result && !error ? <li className="px-2 py-3 text-center text-xs text-ink-muted">Loading values…</li> : null}
        {result && options.length === 0 ? <li className="px-2 py-3 text-center text-xs text-ink-muted">No values match.</li> : null}
        {options.map((option) => {
          const selected = filter.values.includes(option.value);
          return (
            <li
              key={option.value}
              role="option"
              aria-selected={selected}
              onClick={() => toggle(option.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  toggle(option.value);
                }
              }}
              tabIndex={0}
              className="flex cursor-default items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-ink outline-none select-none hover:bg-accent-soft focus-visible:bg-accent-soft"
            >
              <CheckboxMark checked={selected} />
              <span className={option.value === EMPTY_FILTER_VALUE ? "truncate text-ink-muted italic" : "truncate"}>
                {valueLabel(filter.key, option.value)}
              </span>
              <span className="ml-auto pl-2 text-xs text-ink-muted tabular-nums">{option.count.toLocaleString("en-US")}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
