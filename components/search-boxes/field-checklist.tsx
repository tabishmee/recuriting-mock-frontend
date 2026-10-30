"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { SEARCHABLE_FIELDS, type SearchableField } from "@/lib/schemas/search-box";
import { cn } from "@/lib/utils/cn";

const ENTRIES = Object.entries(SEARCHABLE_FIELDS) as [SearchableField, string][];

type FieldChecklistProps = {
  value: SearchableField[];
  onChange: (next: SearchableField[]) => void;
  invalid?: boolean;
  describedBy?: string;
};

/** Checkbox list of the profile fields a search box covers. */
export function FieldChecklist({ value, onChange, invalid, describedBy }: FieldChecklistProps) {
  const toggle = (field: SearchableField, checked: boolean) =>
    onChange(checked ? [...value, field] : value.filter((selected) => selected !== field));

  return (
    <fieldset aria-describedby={describedBy} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <legend className="sr-only">Fields to search</legend>
      {ENTRIES.map(([field, label]) => {
        const checked = value.includes(field);
        const id = `field-${field}`;
        return (
          <label
            key={field}
            htmlFor={id}
            className={cn(
              "flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors duration-150",
              checked ? "border-accent/50 bg-accent-soft text-ink" : "border-border bg-surface text-ink-muted hover:border-border-strong",
              invalid && !checked && "border-danger/40",
            )}
          >
            <Checkbox id={id} checked={checked} onCheckedChange={(next) => toggle(field, next === true)} />
            {label}
          </label>
        );
      })}
    </fieldset>
  );
}
