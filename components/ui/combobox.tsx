"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils/cn";
import { controlClassName } from "./input";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import type { SelectOptionGroup } from "./select";

type ComboboxProps = {
  value: string;
  onValueChange: (value: string) => void;
  groups: SelectOptionGroup[];
  placeholder?: string;
  searchPlaceholder?: string;
  className?: string;
  "aria-label": string;
  "aria-invalid"?: boolean;
};

/** Single-select dropdown with a search box, for long grouped lists. Arrow keys move, Enter picks, Escape closes. */
export function Combobox({
  value,
  onValueChange,
  groups,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  className,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
}: ComboboxProps) {
  const baseId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const selected = useMemo(() => groups.flatMap((group) => group.options).find((option) => option.value === value), [groups, value]);

  // Matches the option text or its group name, so "insurance" lists that whole section.
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return groups
      .map((group) => ({
        ...group,
        options: needle
          ? group.options.filter((option) => `${option.label} ${option.description ?? ""} ${group.label}`.toLowerCase().includes(needle))
          : group.options,
      }))
      .filter((group) => group.options.length);
  }, [groups, query]);
  const flat = useMemo(() => visible.flatMap((group) => group.options), [visible]);
  const positions = useMemo(() => new Map(flat.map((option, index) => [option.value, index])), [flat]);

  const optionId = (index: number) => `${baseId}-option-${index}`;
  const moveTo = (index: number) => {
    const next = Math.max(0, Math.min(flat.length - 1, index));
    setActiveIndex(next);
    listRef.current?.querySelector(`#${CSS.escape(optionId(next))}`)?.scrollIntoView({ block: "nearest" });
  };
  const pick = (optionValue: string) => {
    onValueChange(optionValue);
    setOpen(false);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const actions: Record<string, () => void> = {
      ArrowDown: () => moveTo(activeIndex + 1),
      ArrowUp: () => moveTo(activeIndex - 1),
      Home: () => moveTo(0),
      End: () => moveTo(flat.length - 1),
      Enter: () => flat[activeIndex] && pick(flat[activeIndex].value),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setQuery("");
          setActiveIndex(Math.max(0, groups.flatMap((group) => group.options).findIndex((option) => option.value === value)));
        }
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-controls={`${baseId}-list`}
          aria-expanded={open}
          aria-label={ariaLabel}
          aria-invalid={ariaInvalid}
          className={cn(controlClassName, "group flex h-9 items-center justify-between gap-2 text-left", className)}
        >
          <span className={cn("truncate", !selected && "text-ink-subtle")}>{selected?.label ?? placeholder}</span>
          <ChevronDown aria-hidden className="size-4 shrink-0 text-ink-muted transition-transform duration-200 group-data-[state=open]:rotate-180" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-64 p-0">
        <div className="flex items-center gap-2 border-b border-border px-3">
          <Search aria-hidden className="size-4 shrink-0 text-ink-subtle" />
          <input
            autoFocus
            role="searchbox"
            aria-label={searchPlaceholder}
            aria-controls={`${baseId}-list`}
            aria-activedescendant={flat[activeIndex] ? optionId(activeIndex) : undefined}
            placeholder={searchPlaceholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onKeyDown}
            className="h-10 w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-subtle"
          />
        </div>
        <div ref={listRef} id={`${baseId}-list`} role="listbox" aria-label={ariaLabel} className="max-h-72 overflow-y-auto p-1">
          {flat.length === 0 ? <p className="px-2 py-4 text-center text-xs text-ink-muted">Nothing matches “{query.trim()}”.</p> : null}
          {visible.map((group) => (
            <div key={group.label} role="group" aria-label={group.label}>
              <p className="px-2 pt-2 pb-1 text-xs font-semibold text-ink-subtle uppercase">{group.label}</p>
              {group.options.map((option) => {
                const position = positions.get(option.value) ?? 0;
                const isSelected = option.value === value;
                return (
                  <div
                    key={option.value}
                    id={optionId(position)}
                    role="option"
                    aria-selected={isSelected}
                    onMouseMove={() => setActiveIndex(position)}
                    onClick={() => pick(option.value)}
                    className={cn(
                      "flex cursor-default items-start justify-between gap-2 rounded-md px-2 py-1.5 text-sm text-ink select-none",
                      position === activeIndex && "bg-accent-soft",
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate">{option.label}</span>
                      {option.description ? <span className="block truncate text-xs text-ink-muted">{option.description}</span> : null}
                    </span>
                    {isSelected ? <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" /> : null}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
