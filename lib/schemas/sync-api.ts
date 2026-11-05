import { z } from "zod";

const text = z.string().nullable();

export const syncRunSchema = z.object({
  id: z.string(),
  status: z.enum(["running", "succeeded", "failed"]),
  trigger: z.enum(["manual", "schedule", "cli"]),
  triggeredBy: text,
  mode: z.enum(["sync", "dry_run"]),
  phase: text,
  startedAt: z.string(),
  finishedAt: text,
  durationMs: z.number().nullable(),
  fetched: z.number(),
  created: z.number(),
  updated: z.number(),
  unchanged: z.number(),
  duplicates: z.number(),
  missingFromSource: z.number(),
  deleted: z.number(),
  invalidValues: z.number(),
  error: text,
});

/** Same rules as the API; used by the schedule form before saving. */
export const syncScheduleFormSchema = z.object({
  enabled: z.boolean(),
  frequency: z.enum(["daily", "weekly"]),
  time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Pick a time."),
  weekday: z.number().int().min(0).max(6),
  timezone: z.string().min(1),
});

export const syncScheduleSchema = syncScheduleFormSchema.extend({
  nextRunAt: text,
  lastTriggeredAt: text,
  updatedBy: text,
  updatedAt: text,
});

export const syncStatusSchema = z.object({
  running: syncRunSchema.nullable(),
  lastRun: syncRunSchema.nullable(),
  lastSuccess: syncRunSchema.nullable(),
  schedule: syncScheduleSchema,
  /** Whether this server lets the dashboard start syncs and edit the schedule (off when the API lacks the capacity). */
  controls: z.object({ enabled: z.boolean() }).catch({ enabled: false }),
});

export const SYNC_TIMEZONES = [
  { value: "America/New_York", label: "Eastern (New York)" },
  { value: "America/Chicago", label: "Central (Chicago)" },
  { value: "America/Denver", label: "Mountain (Denver)" },
  { value: "America/Phoenix", label: "Arizona (Phoenix)" },
  { value: "America/Los_Angeles", label: "Pacific (Los Angeles)" },
  { value: "UTC", label: "UTC" },
  { value: "Asia/Karachi", label: "Pakistan (Karachi)" },
] as const;

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
