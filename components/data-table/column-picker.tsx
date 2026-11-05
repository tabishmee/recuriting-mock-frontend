"use client";

import { Columns3, RotateCcw, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckboxMark } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils/cn";

export type PickableColumn = { id: string; label: string; section: string };

type ColumnPickerProps = {
  columns: PickableColumn[];
  visible: string[];
  max: number;
  onChange: (visible: string[]) => void;
  onReset: () => void;
};

/** Every column, grouped and searchable; at most `max` can be shown at once. */
export function ColumnPicker({ columns, visible, max, onChange, onReset }: ColumnPickerProps) {
  const [query, setQuery] = useState("");
  const atLimit = visible.length >= max;

  const sections = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const groups = new Map<string, PickableColumn[]>();
    for (const column of columns) {
      if (needle && !`${column.label} ${column.section}`.toLowerCase().includes(needle)) continue;
      groups.set(column.section, [...(groups.get(column.section) ?? []), column]);
    }
    return [...groups];
  }, [columns, query]);

  const toggle = (id: string) =>
    onChange(visible.includes(id) ? visible.filter((current) => current !== id) : [...visible, id]);

  return (
    <Popover onOpenChange={(open) => (open ? null : setQuery(""))}>
      <PopoverTrigger asChild>
        <Button variant="secondary" size="sm">
          <Columns3 /> Columns
          <span className="text-ink-muted tabular-nums">
            {visible.length}/{max}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex w-80 flex-col gap-2 p-0">
        <div className="flex flex-col gap-2 border-b border-border p-3">
          <div className="relative">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-ink-subtle" />
            <Input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Search ${columns.length} columns`}
              aria-label="Search columns"
              className="h-8 pl-8 text-sm"
            />
          </div>
          <p className={cn("text-xs", atLimit ? "text-possible" : "text-ink-muted")} aria-live="polite">
            {atLimit
              ? `${max} of ${max} shown. Uncheck one to add another.`
              : `${visible.length} of ${max} shown. Pick any columns.`}
          </p>
        </div>
        <div className="max-h-80 overflow-y-auto px-1 pb-1" role="group" aria-label="Columns">
          {sections.length === 0 ? <p className="px-3 py-6 text-center text-xs text-ink-muted">No columns match.</p> : null}
          {sections.map(([section, items]) => (
            <div key={section} className="py-1">
              <p className="px-2 pt-1.5 pb-1 text-[11px] font-semibold tracking-wide text-ink-subtle uppercase">{section}</p>
              {items.map((column) => {
                const checked = visible.includes(column.id);
                const disabled = !checked && atLimit;
                return (
                  <button
                    key={column.id}
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={checked}
                    disabled={disabled}
                    onClick={() => toggle(column.id)}
                    className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm text-ink transition-colors duration-100 hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent"
                  >
                    <CheckboxMark checked={checked} />
                    <span className="truncate">{column.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-end border-t border-border px-2 py-1.5">
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw /> Reset to default
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
