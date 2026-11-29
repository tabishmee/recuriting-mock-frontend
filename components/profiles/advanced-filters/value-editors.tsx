"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AdvancedFilter } from "@/lib/types";
import { DatePicker } from "@/components/ui/date-picker";

type EditorProps = { filter: AdvancedFilter; onChange: (filter: AdvancedFilter) => void };

export function TextValueEditor({ filter, onChange }: EditorProps) {
  return (
    <Input
      autoFocus
      value={filter.values[0] ?? ""}
      onChange={(event) => onChange({ ...filter, values: [event.target.value] })}
      placeholder="Type a word or part of one"
      aria-label="Filter text"
      className="h-8 text-sm"
    />
  );
}

export function DateRangeEditor({ filter, onChange }: EditorProps) {
  const [from = "", to = ""] = filter.values;
  const set = (index: 0 | 1, value: string) => {
    const next = [from, to];
    next[index] = value;
    onChange({ ...filter, values: next });
  };
  return (
    <div className="grid grid-cols-2 gap-2">
      {(["From", "To"] as const).map((label, index) => (
        <div key={label} className="flex flex-col gap-1">
          <Label htmlFor={`${filter.key}-${label}`} className="text-xs text-ink-muted">
            {label}
          </Label>
          <DatePicker
            id={`${filter.key}-${label}`}
            size="sm"
            value={index === 0 ? from : to}
            min={index === 1 ? from || undefined : undefined}
            max={index === 0 ? to || undefined : undefined}
            onChange={(next) => set(index as 0 | 1, next)}
          />
        </div>
      ))}
    </div>
  );
}

/** Min and max; either can be left blank for "at least" or "at most". */
export function NumberRangeEditor({ filter, onChange }: EditorProps) {
  const [min = "", max = ""] = filter.values;
  const set = (index: 0 | 1, value: string) => {
    const next = [min, max];
    next[index] = value;
    onChange({ ...filter, values: next });
  };
  return (
    <div className="flex flex-col gap-1.5">
      <div className="grid grid-cols-2 gap-2">
        {(["Min", "Max"] as const).map((label, index) => (
          <div key={label} className="flex flex-col gap-1">
            <Label htmlFor={`${filter.key}-${label}`} className="text-xs text-ink-muted">
              {label}
            </Label>
            <Input
              id={`${filter.key}-${label}`}
              type="number"
              inputMode="decimal"
              autoFocus={index === 0}
              value={index === 0 ? min : max}
              onChange={(event) => set(index as 0 | 1, event.target.value)}
              placeholder={index === 0 ? "No minimum" : "No maximum"}
              className="h-8 text-sm tabular-nums"
            />
          </div>
        ))}
      </div>
      <p className="text-xs text-ink-subtle">Both ends are included. Leave one blank for “at least” or “at most”.</p>
    </div>
  );
}
