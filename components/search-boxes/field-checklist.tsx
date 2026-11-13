"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils/cn";

export type SearchableFieldOption = { key: string; label: string; section: string };

type FieldChecklistProps = {
  /** Every text field of a profile, in report order. */
  options: SearchableFieldOption[];
  value: string[];
  onChange: (next: string[]) => void;
  invalid?: boolean;
  describedBy?: string;
};

/** Checkbox list of the profile fields a search box covers, grouped by section and filterable by name. */
export function FieldChecklist({ options, value, onChange, invalid, describedBy }: FieldChecklistProps) {
  const [query, setQuery] = useState("");
  const selected = useMemo(() => new Set(value), [value]);

  const sections = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const groups = new Map<string, SearchableFieldOption[]>();
    for (const option of options) {
      if (needle && !`${option.label} ${option.section}`.toLowerCase().includes(needle)) continue;
      groups.set(option.section, [...(groups.get(option.section) ?? []), option]);
    }
    return [...groups];
  }, [options, query]);

  const toggle = (key: string, checked: boolean) => onChange(checked ? [...value, key] : value.filter((field) => field !== key));

  return (
    <fieldset aria-describedby={describedBy} className={cn("rounded-lg border bg-surface", invalid ? "border-danger/50" : "border-border")}>
      <legend className="sr-only">Fields to search</legend>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border px-3 py-2">
        <div className="relative min-w-40 flex-1">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-ink-subtle" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            // Enter would submit the search box form.
            onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
            placeholder="Find a field…"
            aria-label="Find a field"
            className="h-8 w-full rounded-md bg-surface-sunken pr-2.5 pl-8 text-sm text-ink outline-none placeholder:text-ink-subtle focus-visible:ring-2 focus-visible:ring-accent/30 [&::-webkit-search-cancel-button]:hidden"
          />
        </div>
        <span className="text-xs text-ink-muted tabular-nums">
          {value.length} of {options.length} selected
        </span>
        <button
          type="button"
          disabled={!value.length}
          onClick={() => onChange([])}
          className="text-xs font-medium text-accent hover:underline disabled:text-ink-subtle disabled:no-underline"
        >
          Clear
        </button>
      </div>
      <div className="max-h-96 overflow-y-auto px-3 py-1.5">
        {sections.map(([section, fields]) => (
          <div key={section} role="group" aria-label={section} className="py-1.5">
            <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-ink-subtle uppercase">{section}</p>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 xl:grid-cols-3">
              {fields.map(({ key, label }) => {
                const checked = selected.has(key);
                const id = `field-${key}`;
                return (
                  <label
                    key={key}
                    htmlFor={id}
                    title={label}
                    className={cn(
                      "flex min-w-0 cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-1.5 text-sm transition-colors duration-150",
                      checked ? "border-accent/50 bg-accent-soft text-ink" : "border-border bg-surface text-ink-muted hover:border-border-strong",
                    )}
                  >
                    <Checkbox id={id} checked={checked} onCheckedChange={(next) => toggle(key, next === true)} />
                    <span className="truncate">{label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
        {sections.length === 0 ? <p className="py-6 text-center text-sm text-ink-muted">No field matches “{query.trim()}”.</p> : null}
      </div>
    </fieldset>
  );
}
