"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { SegmentedBar, type Segment } from "@/components/campaigns/insights/segmented-bar";
import { cn } from "@/lib/utils/cn";
import { formatDateTime, formatDuration, formatNumber } from "@/lib/utils/format";
import { CopyButton } from "./copy-button";

/** Bar fill for the "nothing happened" share of a run. */
export const QUIET_FILL = "var(--border-strong)";

/** A share that never rounds a real amount down to nothing. */
function share(value: number, total: number) {
  if (!value || !total) return "0%";
  const percent = (value / total) * 100;
  return percent < 1 ? "<1%" : `${Math.round(percent)}%`;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="mb-2.5 text-[11px] font-semibold tracking-wider text-ink-subtle uppercase">{children}</h3>;
}

type StatTileProps = {
  icon: LucideIcon;
  tone: keyof typeof TILE_TONE;
  label: string;
  value: number;
  hint: string;
  className?: string;
};

const TILE_TONE = {
  neutral: { tile: "border-border bg-surface", icon: "bg-surface-sunken text-ink-muted" },
  good: { tile: "border-border bg-surface", icon: "bg-strong-soft text-strong" },
  warning: { tile: "border-border bg-surface", icon: "bg-possible-soft text-possible" },
  // The whole tile is tinted: what it counts is gone for good.
  danger: { tile: "border-danger/20 bg-danger-soft", icon: "bg-surface text-danger" },
};

export function StatTile({ icon: Icon, tone, label, value, hint, className }: StatTileProps) {
  return (
    <div className={cn("flex items-start gap-3 rounded-xl border p-4", TILE_TONE[tone].tile, className)}>
      <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-lg", TILE_TONE[tone].icon)}>
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <dt className="text-xs text-ink-muted">{label}</dt>
        <dd className="text-xl leading-7 font-semibold text-ink tabular-nums">{formatNumber(value)}</dd>
        <p className="mt-0.5 text-xs leading-4 text-ink-subtle">{hint}</p>
      </div>
    </div>
  );
}

type RunBreakdownProps = {
  /** The headline figure and the one beside it. */
  total: { label: string; value: number };
  aside: { label: string; value: number };
  /** What the bar adds up to, for screen readers. */
  barLabel: string;
  parts: (Segment & { hint: string })[];
};

/** A run's headline number, split into parts as a bar and a legend. */
export function RunBreakdown({ total, aside, barLabel, parts }: RunBreakdownProps) {
  const sum = parts.reduce((all, part) => all + part.value, 0);
  return (
    <section className="rounded-xl border border-border bg-surface-muted p-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-ink-muted">{total.label}</p>
          <p className="mt-1 text-4xl leading-none font-semibold tracking-tight text-ink tabular-nums">{formatNumber(total.value)}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-ink-muted">{aside.label}</p>
          <p className="mt-1 text-lg leading-none font-semibold text-ink tabular-nums">{formatNumber(aside.value)}</p>
        </div>
      </div>
      <div className="mt-5">
        <SegmentedBar label={barLabel} segments={parts} />
      </div>
      <dl className="mt-3 divide-y divide-border">
        {parts.map((part) => (
          <div key={part.label} className="flex items-center gap-3 py-2.5 last:pb-0">
            <span aria-hidden className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: part.color }} />
            <dt className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-ink">{part.label}</span>
              <span className="block truncate text-xs text-ink-muted">{part.hint}</span>
            </dt>
            <dd className="flex items-baseline gap-2 tabular-nums">
              <span className="text-sm font-semibold text-ink">{formatNumber(part.value)}</span>
              <span className="w-9 text-right text-xs text-ink-muted">{share(part.value, sum)}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

type RunTimelineProps = {
  startedAt: string;
  durationMs: number | null;
  /** How the run ended (or that it is still going). */
  end: { dot: string; label: string; value: string };
};

/** Start and finish joined by a line, with the time taken between them. */
export function RunTimeline({ startedAt, durationMs, end }: RunTimelineProps) {
  return (
    <ol className="rounded-xl border border-border bg-surface px-4 py-3.5">
      <li className="flex items-center gap-3">
        <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-border-strong" />
        <span className="w-20 shrink-0 text-xs text-ink-muted">Started</span>
        <span className="text-sm text-ink">{formatDateTime(startedAt)}</span>
      </li>
      <li aria-hidden={durationMs === null} className="flex items-center gap-3">
        <span className="flex w-2.5 shrink-0 justify-center">
          <span className="h-7 w-px bg-border-strong" />
        </span>
        {durationMs !== null ? <span className="text-xs text-ink-muted">took {formatDuration(durationMs)}</span> : null}
      </li>
      <li className="flex items-center gap-3">
        <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", end.dot)} />
        <span className="w-20 shrink-0 text-xs text-ink-muted">{end.label}</span>
        <span className="text-sm text-ink">{end.value}</span>
      </li>
    </ol>
  );
}

/** Label / value rows at the foot of a run sheet. */
export function DetailList({ children }: { children: ReactNode }) {
  return <dl className="divide-y divide-border rounded-xl border border-border bg-surface px-4 text-sm">{children}</dl>;
}

export function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-ink-muted">{label}</dt>
      <dd className="min-w-0 truncate text-ink">{children}</dd>
    </div>
  );
}

/** The run's id in full, with a copy button. */
export function RunIdRow({ id }: { id: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      <dt className="shrink-0 text-ink-muted">Run ID</dt>
      <dd className="flex min-w-0 items-center gap-1">
        <span className="truncate font-mono text-xs text-ink">{id}</span>
        <CopyButton value={id} label="Copy run ID" />
      </dd>
    </div>
  );
}
