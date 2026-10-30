"use client";

import { ChevronDown, PlusCircle } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { Badge } from "./badge";
import { controlClassName } from "./input";
import { OptionListbox } from "./option-listbox";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import type { SelectOption } from "./select";

type MultiSelectProps = {
  label: string;
  options: SelectOption[];
  value: string[];
  onValueChange: (value: string[]) => void;
  /** "filter" renders a compact toolbar pill; "field" renders a full-width form control. */
  variant?: "filter" | "field";
  placeholder?: string;
  id?: string;
  className?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

const SEARCHABLE_THRESHOLD = 8;

/** Custom dropdown with checkbox options. */
export function MultiSelect({
  label,
  options,
  value,
  onValueChange,
  variant = "field",
  placeholder = "Select…",
  id,
  className,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);

  const toggle = (optionValue: string) =>
    onValueChange(
      value.includes(optionValue)
        ? value.filter((selected) => selected !== optionValue)
        : [...value, optionValue],
    );

  const selectedLabels = options
    .filter((option) => value.includes(option.value))
    .map((option) => option.label);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {variant === "filter" ? (
          <button
            id={id}
            type="button"
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-lg border border-dashed px-2.5 text-xs font-medium transition-colors duration-150",
              value.length
                ? "border-accent/50 bg-accent-soft text-ink"
                : "border-border-strong bg-surface text-ink-muted hover:border-accent/60 hover:text-ink",
              className,
            )}
          >
            <PlusCircle className="size-3.5" aria-hidden />
            {label}
            {value.length ? (
              <Badge tone="accent" className="ml-0.5 bg-surface px-1.5">
                {value.length === 1 ? selectedLabels[0] : `${value.length} selected`}
              </Badge>
            ) : null}
          </button>
        ) : (
          <button
            id={id}
            type="button"
            aria-describedby={ariaDescribedBy}
            data-invalid={ariaInvalid ? "true" : undefined}
            className={cn(
              controlClassName,
              "group flex min-h-9 items-center justify-between gap-2 py-1 text-left",
              className,
            )}
          >
            <SelectedSummary labels={selectedLabels} placeholder={placeholder} />
            <ChevronDown
              aria-hidden
              className="size-4 shrink-0 text-ink-muted transition-transform duration-200 group-data-[state=open]:rotate-180"
            />
          </button>
        )}
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0" aria-label={label}>
        <OptionListbox
          label={label}
          options={options}
          value={value}
          onToggle={toggle}
          searchable={options.length > SEARCHABLE_THRESHOLD}
        />
        <div className="flex items-center justify-between border-t border-border px-3 py-2 text-xs">
          <span className="text-ink-muted tabular-nums">{value.length} selected</span>
          <button
            type="button"
            disabled={!value.length}
            onClick={() => onValueChange([])}
            className="font-medium text-accent hover:underline disabled:text-ink-subtle disabled:no-underline"
          >
            Clear
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function SelectedSummary({ labels, placeholder }: { labels: string[]; placeholder: string }) {
  if (!labels.length) return <span className="text-ink-subtle">{placeholder}</span>;
  const shown = labels.slice(0, 3);
  return (
    <span className="flex min-w-0 flex-wrap gap-1">
      {shown.map((label) => (
        <Badge key={label} tone="accent">
          {label}
        </Badge>
      ))}
      {labels.length > shown.length ? (
        <Badge tone="neutral">+{labels.length - shown.length}</Badge>
      ) : null}
    </span>
  );
}
