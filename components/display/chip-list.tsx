"use client";

import { useState } from "react";
import { Badge, type BadgeTone } from "@/components/ui/badge";

type ChipListProps = {
  values: string[];
  tone?: BadgeTone;
  /** Display text per value (same order); the full value stays in the tooltip. */
  labels?: string[];
  /** Chips shown before "+N more". */
  max?: number;
};

/** Wrapping chips that collapse long lists behind a "+N more" toggle. */
export function ChipList({ values, tone = "outline", labels, max = 12 }: ChipListProps) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? values : values.slice(0, max);
  return (
    <span className="flex flex-wrap items-center gap-1">
      {shown.map((value, index) => (
        <Badge key={value} tone={tone} title={value} className="max-w-full truncate">
          {labels?.[index] ?? value}
        </Badge>
      ))}
      {values.length > max ? (
        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          className="rounded px-1 text-xs font-medium text-accent hover:underline"
        >
          {expanded ? "Show less" : `+${values.length - max} more`}
        </button>
      ) : null}
    </span>
  );
}
