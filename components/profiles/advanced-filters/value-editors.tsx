"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AdvancedFilter } from "@/lib/types";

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
          <Input
            id={`${filter.key}-${label}`}
            type="date"
            value={index === 0 ? from : to}
            onChange={(event) => set(index as 0 | 1, event.target.value)}
            className="h-8 text-sm"
          />
        </div>
      ))}
    </div>
  );
}
