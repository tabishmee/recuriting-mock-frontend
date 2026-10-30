import { Mail } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export type TimelineStep = { label: string; delayDays: number; detail?: string };

/** Vertical timeline. Each step's delay is counted from the step before it. */
export function DripTimeline({ steps, compact = false }: { steps: TimelineStep[]; compact?: boolean }) {
  const days = steps.reduce<number[]>((acc, step) => {
    const delay = Number.isFinite(step.delayDays) ? step.delayDays : 0;
    return [...acc, (acc.at(-1) ?? 0) + delay];
  }, []);
  return (
    <ol className="relative">
      {steps.map((step, index) => {
        const day = days[index];
        const last = index === steps.length - 1;
        return (
          <li key={`${step.label}-${index}`} className={cn("relative flex gap-3", !last && (compact ? "pb-3" : "pb-5"))}>
            {!last ? <span aria-hidden className="absolute top-7 bottom-0 left-3.5 w-px bg-border-strong" /> : null}
            <span
              className={cn(
                "relative z-10 grid size-7 shrink-0 place-items-center rounded-full border",
                index === 0 ? "border-accent bg-accent text-accent-foreground" : "border-border-strong bg-surface text-ink-muted",
              )}
            >
              <Mail aria-hidden className="size-3.5" />
            </span>
            <div className="min-w-0 pt-0.5">
              <p className="text-sm font-medium text-ink">
                {step.label || "Untitled step"}
                <span className="ml-2 text-xs font-normal text-ink-muted tabular-nums">Day {day}</span>
              </p>
              <p className="text-xs text-ink-muted">
                {index === 0
                  ? step.delayDays === 0
                    ? "Sent when the campaign starts"
                    : `Sent ${step.delayDays} days after start`
                  : `${step.delayDays} day${step.delayDays === 1 ? "" : "s"} after the previous email`}
                {step.detail ? ` · ${step.detail}` : ""}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
