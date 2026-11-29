import { ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { EmailSummary } from "@/lib/data/email";
import { cumulativeDays, percentOf } from "@/lib/email/sequence";
import { formatNumber } from "@/lib/utils/format";

export type FunnelStep = { label: string; delayDays: number };

/** The sequence's steps left to right, each with sent → opened → clicked and what is still waiting. */
export function EmailStepFunnel({ name, steps, summary }: { name: string; steps: FunnelStep[]; summary: EmailSummary }) {
  const days = cumulativeDays(steps);
  const counts = new Map(summary.steps.map((step) => [step.stepIndex, step]));
  // Steps the sequence no longer has (edited after sending) still show their numbers.
  const extra = summary.steps.filter((step) => step.stepIndex >= steps.length);
  const rows = [
    ...steps.map((step, index) => ({ index, label: step.label, day: days[index] as number | null })),
    ...extra.map((step) => ({ index: step.stepIndex, label: step.label, day: null })),
  ];

  return (
    <Card className="p-4">
      <h2 className="mb-3 flex items-baseline gap-2 text-sm font-semibold text-ink">
        Sequence <span className="truncate text-xs font-normal text-ink-muted">{name}</span>
      </h2>
      <ol className="flex flex-wrap gap-2">
        {rows.map((row, position) => {
          const step = counts.get(row.index);
          const sent = step?.sent ?? 0;
          const opened = percentOf(step?.opened ?? 0, sent);
          return (
            <li key={row.index} className="relative min-w-48 flex-1 basis-48 rounded-lg border border-border bg-surface-muted px-3 py-2.5">
              {position < rows.length - 1 ? (
                <ChevronRight aria-hidden className="absolute top-1/2 -right-2.5 z-10 size-4 -translate-y-1/2 rounded-full bg-surface text-ink-subtle" />
              ) : null}
              <p className="flex items-baseline justify-between gap-2">
                <span className="truncate text-sm font-medium text-ink">{row.label}</span>
                <span className="shrink-0 text-xs text-ink-muted tabular-nums">{row.day === null ? "Removed" : `Day ${row.day}`}</span>
              </p>
              <p className="mt-1 text-xs text-ink-muted tabular-nums">
                <span className="font-semibold text-ink">{formatNumber(sent)}</span> sent · {formatNumber(step?.opened ?? 0)} opened ·{" "}
                {formatNumber(step?.clicked ?? 0)} clicked
                {step?.pending ? <span className="text-accent"> · {formatNumber(step.pending)} pending</span> : null}
              </p>
              <span title={`${opened}% of sent emails opened`} className="mt-2 block h-1 overflow-hidden rounded-full bg-surface-sunken">
                <span className="block h-full rounded-full bg-accent" style={{ width: `${opened}%` }} />
              </span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
