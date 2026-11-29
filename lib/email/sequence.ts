/** A drip step's wait is counted from the previous email; these turn that into "Day N" from the start. */
export function cumulativeDays(steps: readonly { delayDays: number }[]): number[] {
  let day = 0;
  return steps.map((step) => (day += Number.isFinite(step.delayDays) ? Math.max(0, step.delayDays) : 0));
}

/** "Day 0 Invite → Day 3 Follow-up 1 → Day 10 Follow-up 2". */
export function describeSequence(steps: readonly { label: string; delayDays: number }[]): string {
  const days = cumulativeDays(steps);
  return steps.map((step, index) => `Day ${days[index]} ${step.label}`).join(" → ");
}

/** Whole-number percent of a total; 0 when there is nothing to divide by. */
export function percentOf(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}
