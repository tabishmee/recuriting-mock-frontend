"use client";

import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils/cn";
import { controlClassName } from "./input";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

/** Calendar days as plain numbers: no Date objects in local time, so a day can never shift by a time zone. */
type Day = { y: number; m: number; d: number };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const pad = (value: number) => String(value).padStart(2, "0");

const parse = (value: string | null | undefined): Day | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
  return match ? { y: Number(match[1]), m: Number(match[2]) - 1, d: Number(match[3]) } : null;
};
const iso = ({ y, m, d }: Day) => `${y}-${pad(m + 1)}-${pad(d)}`;
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
const weekday = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).getUTCDay();
const addDays = (day: Day, count: number): Day => {
  const date = new Date(Date.UTC(day.y, day.m, day.d + count));
  return { y: date.getUTCFullYear(), m: date.getUTCMonth(), d: date.getUTCDate() };
};
const addMonths = (day: Day, count: number): Day => {
  const total = day.y * 12 + day.m + count;
  const y = Math.floor(total / 12);
  const m = total - y * 12;
  return { y, m, d: Math.min(day.d, daysIn(y, m)) };
};
const today = (): Day => {
  const now = new Date();
  return { y: now.getFullYear(), m: now.getMonth(), d: now.getDate() };
};
/** "Nov 29, 2026". */
export const formatDay = (value: string) => {
  const day = parse(value);
  return day ? `${MONTHS[day.m]!.slice(0, 3)} ${day.d}, ${day.y}` : "";
};

type DatePickerProps = {
  id?: string;
  /** "YYYY-MM-DD", or "" when empty. */
  value: string;
  onChange: (value: string) => void;
  /** Earliest / latest day that can be picked ("YYYY-MM-DD"). */
  min?: string;
  max?: string;
  placeholder?: string;
  disabled?: boolean;
  /** "sm" for dense filter panels. */
  size?: "sm" | "md";
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

/** A date chosen from a calendar, instead of the browser's own control; the same look everywhere in the app. */
export function DatePicker({ id, value, onChange, min, max, placeholder = "Pick a date", disabled, size = "md", className, ...aria }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const selected = parse(value);
  const [focus, setFocus] = useState<Day>(() => selected ?? today());
  const [view, setView] = useState<"days" | "months">("days");
  const grid = useRef<HTMLDivElement>(null);
  const lower = parse(min);
  const upper = parse(max);
  const blocked = (day: Day) => (lower !== null && iso(day) < iso(lower)) || (upper !== null && iso(day) > iso(upper));

  const openChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      setFocus(selected ?? today());
      setView("days");
    }
  };
  const pick = (day: Day) => {
    if (blocked(day)) return;
    onChange(iso(day));
    setOpen(false);
  };
  // Move the highlighted day and keep keyboard focus on it.
  const moveTo = (day: Day) => {
    setFocus(day);
    requestAnimationFrame(() => grid.current?.querySelector<HTMLButtonElement>(`[data-day="${iso(day)}"]`)?.focus());
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const steps: Record<string, () => Day> = {
      ArrowLeft: () => addDays(focus, -1),
      ArrowRight: () => addDays(focus, 1),
      ArrowUp: () => addDays(focus, -7),
      ArrowDown: () => addDays(focus, 7),
      PageUp: () => addMonths(focus, -1),
      PageDown: () => addMonths(focus, 1),
      Home: () => addDays(focus, -weekday(focus.y, focus.m, focus.d)),
      End: () => addDays(focus, 6 - weekday(focus.y, focus.m, focus.d)),
    };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    moveTo(step());
  };

  // Six rows of seven days, starting on the Sunday on or before the 1st.
  const first = { y: focus.y, m: focus.m, d: 1 };
  const start = addDays(first, -weekday(first.y, first.m, 1));
  const cells = Array.from({ length: 42 }, (_, index) => addDays(start, index));
  const now = today();
  const small = size === "sm";

  return (
    <Popover open={open} onOpenChange={openChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          disabled={disabled}
          {...aria}
          className={cn(controlClassName, "group flex items-center gap-2 text-left", small ? "h-8 px-2.5 text-xs" : "h-9", className)}
        >
          <CalendarDays aria-hidden className={cn("shrink-0 text-ink-muted", small ? "size-3.5" : "size-4")} />
          <span className={cn("min-w-0 flex-1 truncate tabular-nums", !selected && "text-ink-subtle")}>{selected ? formatDay(value) : placeholder}</span>
          <ChevronDown aria-hidden className="size-4 shrink-0 text-ink-muted transition-transform duration-200 group-data-[state=open]:rotate-180" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[18.5rem] p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setView(view === "days" ? "months" : "days")}
            aria-label={view === "days" ? "Choose month and year" : "Back to days"}
            className="flex items-center gap-1 rounded-md px-2 py-1 text-sm font-semibold text-ink hover:bg-surface-sunken"
          >
            {view === "days" ? `${MONTHS[focus.m]} ${focus.y}` : focus.y}
            <ChevronDown aria-hidden className={cn("size-3.5 text-ink-muted transition-transform", view === "months" && "rotate-180")} />
          </button>
          <div className="flex">
            {(["previous", "next"] as const).map((direction) => (
              <button
                key={direction}
                type="button"
                aria-label={`${direction === "previous" ? "Previous" : "Next"} ${view === "days" ? "month" : "year"}`}
                onClick={() => setFocus(addMonths(focus, (direction === "previous" ? -1 : 1) * (view === "days" ? 1 : 12)))}
                className="grid size-8 place-items-center rounded-md text-ink-muted hover:bg-surface-sunken hover:text-ink"
              >
                {direction === "previous" ? <ChevronLeft aria-hidden className="size-4" /> : <ChevronRight aria-hidden className="size-4" />}
              </button>
            ))}
          </div>
        </div>

        {view === "months" ? (
          <div className="grid grid-cols-3 gap-1.5 py-1">
            {MONTHS.map((name, month) => {
              const current = selected?.y === focus.y && selected.m === month;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    setFocus({ y: focus.y, m: month, d: Math.min(focus.d, daysIn(focus.y, month)) });
                    setView("days");
                  }}
                  className={cn(
                    "h-10 rounded-lg text-sm transition-colors",
                    current ? "bg-accent font-semibold text-accent-foreground" : "text-ink hover:bg-surface-sunken",
                  )}
                >
                  {name.slice(0, 3)}
                </button>
              );
            })}
          </div>
        ) : (
          <div ref={grid} role="grid" aria-label={`${MONTHS[focus.m]} ${focus.y}`} onKeyDown={onKeyDown}>
            <div role="row" className="grid grid-cols-7">
              {WEEKDAYS.map((name) => (
                <span key={name} role="columnheader" className="grid h-8 place-items-center text-[11px] font-semibold tracking-wide text-ink-subtle uppercase">
                  {name}
                </span>
              ))}
            </div>
            <div role="rowgroup" className="grid grid-cols-7 gap-y-0.5">
              {cells.map((day) => {
                const key = iso(day);
                const outside = day.m !== focus.m;
                const isSelected = selected !== null && key === iso(selected);
                const isToday = key === iso(now);
                const isFocus = key === iso(focus);
                const off = blocked(day);
                return (
                  <button
                    key={key}
                    type="button"
                    role="gridcell"
                    data-day={key}
                    tabIndex={isFocus ? 0 : -1}
                    disabled={off}
                    aria-selected={isSelected}
                    aria-label={`${MONTHS[day.m]} ${day.d}, ${day.y}`}
                    onClick={() => pick(day)}
                    className={cn(
                      "mx-auto grid size-9 place-items-center rounded-full text-sm tabular-nums transition-colors duration-100",
                      "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:cursor-not-allowed disabled:text-ink-subtle/50 disabled:line-through",
                      isSelected
                        ? "bg-accent font-semibold text-accent-foreground hover:bg-accent-hover"
                        : cn("hover:bg-surface-sunken", outside ? "text-ink-subtle" : "text-ink", isToday && "font-semibold text-accent ring-1 ring-accent/40 ring-inset"),
                    )}
                  >
                    {day.d}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
          <button
            type="button"
            onClick={() => {
              onChange("");
              setOpen(false);
            }}
            disabled={!selected}
            className="rounded-md px-2 py-1 text-xs font-medium text-ink-muted hover:bg-surface-sunken hover:text-ink disabled:opacity-40"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => pick(now)}
            disabled={blocked(now)}
            className="rounded-md px-2 py-1 text-xs font-medium text-accent hover:bg-accent-soft disabled:opacity-40"
          >
            Today
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
