"use client";

import { CalendarDays, Check } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils/cn";
import { DATE_PRESETS, parseDay, type DatePreset } from "@/lib/utils/date-range";
import { useSharedUrlState } from "./url-state-context";

/** URL params a date filter writes; pass them to `ResetFilters` too. */
export const DATE_FILTER_PARAMS = ["date", "from", "to"];

const PRESETS = Object.entries(DATE_PRESETS) as [DatePreset, string][];
const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const formatDay = (day: string) => dayFormat.format(new Date(`${day}T00:00:00Z`));

/** URL-bound date filter for a table toolbar: quick ranges or custom days, in UTC like the table's times. */
export function DateFilter({ label = "Date" }: { label?: string }) {
  const { searchParams, setParams } = useSharedUrlState();
  const [open, setOpen] = useState(false);

  const raw = searchParams.get("date");
  const preset = raw && raw in DATE_PRESETS ? (raw as DatePreset) : null;
  // Custom days only count when no quick range is picked.
  const day = (key: "from" | "to") => (!preset && parseDay(searchParams.get(key) ?? undefined) !== null ? searchParams.get(key)! : "");
  const from = day("from");
  const to = day("to");

  const summary = preset
    ? DATE_PRESETS[preset]
    : from && to
      ? from === to
        ? formatDay(from)
        : `${formatDay(from)} – ${formatDay(to)}`
      : from
        ? `From ${formatDay(from)}`
        : to
          ? `Until ${formatDay(to)}`
          : null;

  const pickPreset = (next: DatePreset) => {
    setParams({ date: preset === next ? null : next, from: null, to: null });
    setOpen(false);
  };
  const pickDay = (key: "from" | "to", value: string) => setParams({ date: null, from, to, [key]: value || null });

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-lg border border-dashed px-2.5 text-xs font-medium transition-colors duration-150",
            summary ? "border-accent/50 bg-accent-soft text-ink" : "border-border-strong bg-surface text-ink-muted hover:border-accent/60 hover:text-ink",
          )}
        >
          <CalendarDays className="size-3.5" aria-hidden />
          {label}
          {summary ? (
            <Badge tone="accent" className="ml-0.5 bg-surface px-1.5">
              {summary}
            </Badge>
          ) : null}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0" aria-label={`Filter by ${label.toLowerCase()}`}>
        <div role="radiogroup" aria-label="Quick ranges" className="flex flex-col p-1">
          {PRESETS.map(([value, text]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={preset === value}
              onClick={() => pickPreset(value)}
              className={cn(
                "flex h-8 items-center justify-between rounded-md px-2.5 text-sm transition-colors duration-150 hover:bg-surface-sunken",
                preset === value ? "font-medium text-ink" : "text-ink-muted hover:text-ink",
              )}
            >
              {text}
              {preset === value ? <Check aria-hidden className="size-4 text-accent" /> : null}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-border p-3">
          <p className="col-span-2 text-xs font-medium text-ink-muted">Custom range</p>
          <label className="flex flex-col gap-1 text-xs text-ink-muted">
            From
            <Input type="date" value={from} max={to || undefined} onChange={(event) => pickDay("from", event.target.value)} className="h-8 px-2 text-xs" />
          </label>
          <label className="flex flex-col gap-1 text-xs text-ink-muted">
            To
            <Input type="date" value={to} min={from || undefined} onChange={(event) => pickDay("to", event.target.value)} className="h-8 px-2 text-xs" />
          </label>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border px-3 py-2 text-xs">
          <span className="text-ink-muted">Days are in UTC, like the table.</span>
          <button
            type="button"
            disabled={!summary}
            onClick={() => setParams({ date: null, from: null, to: null })}
            className="font-medium text-accent hover:underline disabled:text-ink-subtle disabled:no-underline"
          >
            Clear
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
