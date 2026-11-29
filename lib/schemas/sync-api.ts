import { z } from "zod";

const text = z.string().nullable();

const count = z.number().catch(0);

/** What one Zoho table contributed to a run. Unknown keys are ignored; write counts are missing on previews. */
export const syncTableDetailSchema = z.object({
  label: z.string(),
  fetched: count,
  /** Clean rows after placeholders and duplicates were folded away. */
  rows: count,
  /** Zoho placeholder rows for profiles with no records. */
  empty: count,
  duplicates: count,
  /** Flagged values per database column. */
  issues: z.record(z.string(), z.number()).catch({}),
  issueSamples: z
    .array(z.object({ profileId: z.string(), column: z.string(), raw: z.string(), problem: z.string() }))
    .catch([]),
  created: z.number().optional(),
  updated: z.number().optional(),
  unchanged: z.number().optional(),
  deleted: z.number().optional(),
  /** Profile ids on related rows that match no profile. */
  orphans: z.array(z.string()).catch([]),
});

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
  /** Per-table breakdown, keyed by database table; older runs have none. */
  details: z
    .object({ tables: z.record(z.string(), syncTableDetailSchema) })
    .nullish()
    .catch(null),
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
