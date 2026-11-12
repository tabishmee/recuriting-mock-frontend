"use client";

import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils/cn";
import { formatNumber, formatPercent } from "@/lib/utils/format";

export type Segment = { label: string; value: number; color: string };

type SegmentedBarProps = {
  segments: Segment[];
  /** What the whole bar adds up to, for the screen-reader summary. */
  label: string;
  /** "tall" prints each amount inside its block; "thin" sits next to text that already gives the figures. */
  size?: "tall" | "thin";
};

/** One whole split into parts, with a 2px gap between them. Hover a part for its name, amount and share. */
export function SegmentedBar({ segments, label, size = "thin" }: SegmentedBarProps) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const parts = segments.filter((segment) => segment.value > 0);
  const summary = segments.map((segment) => `${segment.label} ${formatNumber(segment.value)}`).join(", ");
  const tall = size === "tall";
  return (
    <div role="img" aria-label={`${label}: ${summary}`} className={cn("flex w-full gap-0.5", tall ? "h-7" : "h-2")}>
      {parts.length === 0 ? <span className="h-full w-full rounded-full bg-surface-sunken" /> : null}
      {parts.map((segment) => (
        <Tooltip key={segment.label} content={`${segment.label}: ${formatNumber(segment.value)} (${formatPercent(segment.value, total)})`}>
          <span
            className={cn("flex min-w-1 items-center overflow-hidden", tall ? "rounded px-2" : "rounded-full")}
            style={{ flexGrow: segment.value, flexBasis: 0, backgroundColor: segment.color }}
          >
            {/* A block too narrow for its figure shows none; the legend and tooltip still carry it. */}
            {tall && segment.value / total >= 0.12 ? (
              <span className="text-xs font-semibold text-white tabular-nums">{formatNumber(segment.value)}</span>
            ) : null}
          </span>
        </Tooltip>
      ))}
    </div>
  );
}
