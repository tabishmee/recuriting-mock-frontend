import { z } from "zod";
import { RUN_STATUSES, RUN_TYPES } from "@/config/constants";
import { keysOf } from "@/lib/utils/enum";

export const runTypeSchema = z.enum(keysOf(RUN_TYPES));
export const runStatusSchema = z.enum(keysOf(RUN_STATUSES));

export const recordErrorSchema = z.object({
  profileId: z.string(),
  profileName: z.string(),
  field: z.string(),
  message: z.string(),
  severity: z.enum(["warning", "error"]),
});

/** One Zoho sync or matching run, with its record-level errors. */
export const runSchema = z.object({
  id: z.string(),
  type: runTypeSchema,
  campaignId: z.string().nullable(),
  startedAt: z.string(),
  durationMs: z.number(),
  processed: z.number(),
  added: z.number(),
  updated: z.number(),
  flagged: z.number(),
  errors: z.number(),
  status: runStatusSchema,
  triggeredBy: z.string(),
  recordErrors: z.array(recordErrorSchema),
});

export const runFiltersSchema = z.object({
  type: z.array(runTypeSchema),
  status: z.array(runStatusSchema),
});
