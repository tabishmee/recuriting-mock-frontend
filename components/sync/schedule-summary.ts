import { SYNC_TIMEZONES, WEEKDAYS } from "@/lib/schemas/sync-api";
import type { SyncScheduleForm } from "@/lib/types";

export const timezoneLabel = (timezone: string) => SYNC_TIMEZONES.find((zone) => zone.value === timezone)?.label ?? timezone;

/** "Every day at 02:00" or "Every Monday at 02:00". */
export function describeSchedule({ frequency, weekday, time }: Pick<SyncScheduleForm, "frequency" | "weekday" | "time">): string {
  return frequency === "weekly" ? `Every ${WEEKDAYS[weekday]} at ${time}` : `Every day at ${time}`;
}

export const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
