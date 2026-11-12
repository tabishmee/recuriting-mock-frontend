import { formatNumber, formatPercent } from "@/lib/utils/format";

export type FunnelStep = { label: string; note: string; value: number };

const ROW = 64;
const GAP = 3;
const MIN_WIDTH = 0.08;

/**
 * A funnel: each band narrows into the next step. Widths follow the square root of the count,
 * so a step holding 1% of the profiles is still a readable band; the exact numbers sit beside it.
 */
export function FunnelChart({ steps, color }: { steps: FunnelStep[]; color: string }) {
  const top = Math.max(1, steps[0]?.value ?? 1);
  const width = (value: number) => Math.max(MIN_WIDTH, Math.sqrt(value / top)) * 100;
  return (
    <ol className="flex flex-col" style={{ gap: GAP }}>
      {steps.map((step, index) => {
        const from = width(step.value);
        const to = width(steps[index + 1]?.value ?? step.value);
        const previous = steps[index - 1];
        return (
          <li key={step.label} className="grid grid-cols-[minmax(0,1fr)_38%_minmax(0,1fr)] items-center gap-4" style={{ height: ROW }}>
            <div className="min-w-0 text-right">
              <p className="truncate text-sm font-medium text-ink">{step.label}</p>
              <p className="truncate text-xs text-ink-muted">{step.note}</p>
            </div>
            <svg aria-hidden viewBox={`0 0 100 ${ROW}`} preserveAspectRatio="none" className="size-full">
              <polygon
                points={`${50 - from / 2},0 ${50 + from / 2},0 ${50 + to / 2},${ROW} ${50 - to / 2},${ROW}`}
                fill={color}
                opacity={1 - index * 0.12}
              />
            </svg>
            <div className="min-w-0">
              <p className="text-base font-semibold text-ink tabular-nums">{formatNumber(step.value)}</p>
              <p className="truncate text-xs text-ink-muted">
                {previous ? `${formatPercent(step.value, previous.value)} of the step before` : "Starting point"}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
