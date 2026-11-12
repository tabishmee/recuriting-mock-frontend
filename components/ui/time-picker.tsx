"use client";

import { ChevronDown, Clock } from "lucide-react";
import { ToggleGroup } from "radix-ui";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { formatClock12 } from "@/lib/utils/format";
import { Button } from "./button";
import { controlClassName } from "./input";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

const pad = (value: number) => String(value).padStart(2, "0");
const HOURS = Array.from({ length: 24 }, (_, hour) => pad(hour));
const MINUTES = Array.from({ length: 12 }, (_, step) => pad(step * 5));

type TimePickerProps = {
  id?: string;
  /** 24-hour "HH:MM". */
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

type TimeGridProps = { label: string; options: string[]; value: string; onChange: (value: string) => void };

/** One row of choices; arrow keys move between them. */
function TimeGrid({ label, options, value, onChange }: TimeGridProps) {
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-ink-subtle uppercase">{label}</p>
      <ToggleGroup.Root
        type="single"
        aria-label={label}
        value={value}
        // Clicking the chosen value again keeps it chosen.
        onValueChange={(next) => (next ? onChange(next) : null)}
        className="grid grid-cols-6 gap-1"
      >
        {options.map((option) => (
          <ToggleGroup.Item
            key={option}
            value={option}
            className="h-8 rounded-md text-sm text-ink tabular-nums transition-colors duration-100 hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent data-[state=on]:bg-accent data-[state=on]:font-semibold data-[state=on]:text-accent-foreground"
          >
            {option}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
    </div>
  );
}

/** Time of day chosen from an hour grid and a minute grid, instead of the browser's own control. */
export function TimePicker({ id, value, onChange, disabled, className, ...aria }: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const [hour = "", minute = ""] = /^\d{2}:\d{2}$/.test(value) ? value.split(":") : [];
  // A minute between the 5-minute steps (saved earlier) still shows as a choice.
  const minutes = minute && !MINUTES.includes(minute) ? [...MINUTES, minute].sort() : MINUTES;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          disabled={disabled}
          {...aria}
          className={cn(controlClassName, "group flex h-9 items-center gap-2 text-left", className)}
        >
          <Clock aria-hidden className="size-4 shrink-0 text-ink-muted" />
          <span className={cn("tabular-nums", !hour && "text-ink-subtle")}>{hour ? value : "Pick a time"}</span>
          <span className="ml-auto text-xs text-ink-muted tabular-nums">{formatClock12(value)}</span>
          <ChevronDown aria-hidden className="size-4 shrink-0 text-ink-muted transition-transform duration-200 group-data-[state=open]:rotate-180" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="flex w-[17.5rem] flex-col gap-3.5 p-4">
        <div className="flex items-baseline justify-between border-b border-border pb-3">
          <p className="text-2xl leading-none font-semibold tracking-tight text-ink tabular-nums">{hour ? value : "--:--"}</p>
          <p className="text-xs text-ink-muted tabular-nums">{formatClock12(value)}</p>
        </div>
        <TimeGrid label="Hour" options={HOURS} value={hour} onChange={(next) => onChange(`${next}:${minute || "00"}`)} />
        <TimeGrid label="Minute" options={minutes} value={minute} onChange={(next) => onChange(`${hour || "00"}:${next}`)} />
        <Button variant="primary" size="sm" onClick={() => setOpen(false)} className="self-end">
          Done
        </Button>
      </PopoverContent>
    </Popover>
  );
}
