"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils/cn";
import { CheckboxMark } from "./checkbox";
import type { SelectOption } from "./select";

type OptionListboxProps = {
  options: SelectOption[];
  value: string[];
  onToggle: (value: string) => void;
  searchable: boolean;
  label: string;
};

/**
 * Keyboard-driven multi-select listbox. Focus stays on the filter input (or the
 * list itself) and the active option is announced with aria-activedescendant.
 */
export function OptionListbox({ options, value, onToggle, searchable, label }: OptionListboxProps) {
  const baseId = useId();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? options.filter((option) => option.label.toLowerCase().includes(needle)) : options;
  }, [options, query]);

  const optionId = (index: number) => `${baseId}-option-${index}`;
  const activeOption = visible[activeIndex];

  const moveTo = (index: number) => {
    const next = Math.max(0, Math.min(visible.length - 1, index));
    setActiveIndex(next);
    listRef.current
      ?.querySelector(`#${CSS.escape(optionId(next))}`)
      ?.scrollIntoView({ block: "nearest" });
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const keyActions: Record<string, () => void> = {
      ArrowDown: () => moveTo(activeIndex + 1),
      ArrowUp: () => moveTo(activeIndex - 1),
      Home: () => moveTo(0),
      End: () => moveTo(visible.length - 1),
      Enter: () => activeOption && onToggle(activeOption.value),
    };
    if (!searchable) keyActions[" "] = keyActions.Enter;
    const action = keyActions[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  };

  const listId = `${baseId}-list`;
  const activeDescendant = activeOption ? optionId(activeIndex) : undefined;

  return (
    <div className="flex flex-col">
      {searchable ? (
        <div className="border-b border-border p-2">
          <input
            autoFocus
            role="combobox"
            aria-expanded
            aria-controls={listId}
            aria-activedescendant={activeDescendant}
            onKeyDown={handleKeyDown}
            aria-label={`Filter ${label} options`}
            placeholder={`Filter ${label.toLowerCase()}…`}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            className="h-8 w-full rounded-md bg-surface-sunken px-2.5 text-sm text-ink outline-none placeholder:text-ink-subtle focus-visible:ring-2 focus-visible:ring-accent/30"
          />
        </div>
      ) : null}
      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        aria-multiselectable
        aria-label={label}
        tabIndex={searchable ? -1 : 0}
        autoFocus={!searchable}
        className="max-h-64 overflow-y-auto p-1 outline-none"
        aria-activedescendant={searchable ? undefined : activeDescendant}
        onKeyDown={searchable ? undefined : handleKeyDown}
      >
        {visible.length === 0 ? (
          <li className="px-2 py-3 text-center text-xs text-ink-muted">No options match.</li>
        ) : null}
        {visible.map((option, index) => {
          const selected = value.includes(option.value);
          return (
            <li
              key={option.value}
              id={optionId(index)}
              role="option"
              aria-selected={selected}
              onMouseMove={() => setActiveIndex(index)}
              onClick={() => onToggle(option.value)}
              className={cn(
                "flex cursor-default items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-ink transition-colors duration-100 select-none",
                index === activeIndex && "bg-accent-soft",
              )}
            >
              <CheckboxMark checked={selected} />
              <span className="truncate">{option.label}</span>
              {option.count !== undefined ? (
                <span className="ml-auto pl-2 text-xs text-ink-muted tabular-nums">{option.count.toLocaleString("en-US")}</span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
