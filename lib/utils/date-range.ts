export const DATE_PRESETS = { today: "Today", yesterday: "Yesterday", week: "This week", month: "This month" } as const;

export type DatePreset = keyof typeof DATE_PRESETS;

/** A quick range, or custom days as YYYY-MM-DD (both ends included). */
export type DateFilter = { preset?: DatePreset; from?: string; to?: string };

const DAY_MS = 86_400_000;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Midnight UTC of a YYYY-MM-DD day, or null when it isn't a real date. */
export function parseDay(value: string | undefined): number | null {
  if (!value || !ISO_DAY.test(value)) return null;
  const time = Date.parse(`${value}T00:00:00Z`);
  return Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== value ? null : time;
}

/** The span a date filter covers as ISO times, `from` included and `to` excluded. Days are UTC, like the times the app shows. */
export function resolveDateRange({ preset, from, to }: DateFilter, now: Date): { from?: string; to?: string } {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const span = (start: number | null, end: number | null) => ({
    ...(start === null ? {} : { from: new Date(start).toISOString() }),
    ...(end === null ? {} : { to: new Date(end).toISOString() }),
  });
  switch (preset) {
    case "today":
      return span(today, today + DAY_MS);
    case "yesterday":
      return span(today - DAY_MS, today);
    case "week":
      // Weeks start on Monday.
      return span(today - ((now.getUTCDay() + 6) % 7) * DAY_MS, today + DAY_MS);
    case "month":
      return span(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1), today + DAY_MS);
  }
  const start = parseDay(from);
  const end = parseDay(to);
  // A range typed backwards still means the days between the two.
  if (start !== null && end !== null && start > end) return span(end, start + DAY_MS);
  return span(start, end === null ? null : end + DAY_MS);
}
