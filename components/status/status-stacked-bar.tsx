import { MATCH_STATUSES } from "@/config/constants";
import { cn } from "@/lib/utils/cn";
import type { MatchStatus } from "@/lib/types";

type Counts = Record<MatchStatus, number>;

const SEGMENTS: { key: MatchStatus; className: string }[] = [
  { key: "strong", className: "bg-strong" },
  { key: "possible", className: "bg-possible" },
  { key: "ncq", className: "bg-border-strong" },
];

/** Thin stacked bar of Strong / Possible / NCQ with an accessible text summary. */
export function StatusStackedBar({ counts, className, showLegend = false }: { counts: Counts; className?: string; showLegend?: boolean }) {
  const total = counts.strong + counts.possible + counts.ncq;
  const summary = SEGMENTS.map(({ key }) => `${counts[key].toLocaleString("en-US")} ${MATCH_STATUSES[key]}`).join(", ");

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div role="img" aria-label={summary} className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full bg-surface-sunken">
        {total
          ? SEGMENTS.map(({ key, className: tone }) =>
              counts[key] ? (
                <span
                  key={key}
                  className={cn("h-full rounded-full transition-[width] duration-500 ease-out", tone)}
                  style={{ width: `${(counts[key] / total) * 100}%` }}
                />
              ) : null,
            )
          : null}
      </div>
      {showLegend ? (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted" aria-hidden>
          {SEGMENTS.map(({ key, className: tone }) => (
            <li key={key} className="flex items-center gap-1.5">
              <span className={cn("size-2 rounded-full", tone)} />
              {MATCH_STATUSES[key]}
              <span className="font-medium text-ink tabular-nums">{counts[key].toLocaleString("en-US")}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
