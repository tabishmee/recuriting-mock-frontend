import { z } from "zod";
import { campaignSchema, campaignStatusSchema, campaignTypeSchema, matchStatusSchema, resultOverrideSchema } from "./campaign";
import { filterPresetSchema } from "./filter-preset";
import { dataIssueSchema } from "./profile";

/** Shapes the campaigns API returns. */

export const matchSummarySchema = z.object({
  total: z.number(),
  strong: z.number(),
  possible: z.number(),
  ncq: z.number(),
  review: z.number(),
  requiredPass: z.number(),
  excluded: z.number(),
});

export const campaignListItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: campaignTypeSchema,
  status: campaignStatusSchema,
  ownerId: z.string(),
  ownerName: z.string(),
  createdAt: z.string(),
  lastRunAt: z.string().nullable(),
  targetCount: z.number(),
  counts: matchSummarySchema,
});

export const campaignDirectorySchema = z.object({
  campaigns: z.array(z.object({ id: z.string(), name: z.string(), status: campaignStatusSchema })),
  active: z.number(),
});

export const outcomeSchema = z.enum(["pass", "fail", "missing"]);

export const matchRowSchema = z.object({
  profileId: z.string(),
  company: z.string(),
  state: z.string().nullable(),
  email: z.string().nullable(),
  hasUsableEmail: z.boolean(),
  status: matchStatusSchema,
  computedStatus: matchStatusSchema,
  override: resultOverrideSchema.nullable(),
  needsReview: z.boolean(),
  excludedBy: z.array(z.object({ id: z.string(), name: z.string() })),
  requiredMet: z.number(),
  requiredTotal: z.number(),
  preferredPct: z.number(),
  preferredTotal: z.number(),
  preferredAssumed: z.number(),
  flags: z.array(dataIssueSchema),
  outcomes: z.record(z.string(), outcomeSchema),
});

export const campaignResultsSchema = z.object({
  data: z.array(matchRowSchema),
  meta: z.object({ page: z.number(), pageSize: z.number(), total: z.number(), totalPages: z.number() }),
  summary: matchSummarySchema,
});

/** Counts and breakdowns behind the campaign's Results charts. */
export const campaignInsightsSchema = z.object({
  summary: matchSummarySchema,
  eligible: z.number(),
  contactable: z.number(),
  manualOverrides: z.number(),
  states: z.array(z.object({ state: z.string(), strong: z.number(), possible: z.number() })),
  otherStates: z.number(),
  rules: z.array(z.object({ ruleId: z.string(), pass: z.number(), fail: z.number(), missing: z.number() })),
  flags: z.array(z.object({ issue: dataIssueSchema, count: z.number() })),
  preferredScores: z.array(z.object({ label: z.string(), count: z.number() })),
});

export const campaignBoardSchema = z.array(z.object({ status: matchStatusSchema, total: z.number(), rows: z.array(matchRowSchema) }));

export const campaignExportSchema = z.object({ campaign: campaignSchema, rows: z.array(matchRowSchema) });

export const campaignRunSchema = z.object({
  id: z.string(),
  campaignId: z.string(),
  campaignName: z.string(),
  status: z.enum(["succeeded", "failed"]),
  triggeredBy: z.string(),
  startedAt: z.string(),
  durationMs: z.number(),
  processed: z.number(),
  strong: z.number(),
  possible: z.number(),
  ncq: z.number().default(0),
  review: z.number(),
  /** Left out because another active campaign is already recruiting them. */
  excluded: z.number().default(0),
  /** Profiles that meet every Required criterion, with or without a usable email. */
  requiredPass: z.number().default(0),
  error: z.string().nullable(),
});

export const presetSummarySchema = filterPresetSchema.extend({
  createdByName: z.string(),
  estimate: matchSummarySchema,
  usedIn: z.array(z.object({ id: z.string(), name: z.string(), status: campaignStatusSchema })),
});

export const searchBoxTestSchema = z.object({
  perField: z.record(z.string(), z.number()),
  total: z.number(),
  profileCount: z.number(),
});

export const searchBoxDeleteSchema = z.object({
  deleted: z.boolean(),
  usedBy: z.array(z.object({ id: z.string(), name: z.string() })),
});

export const searchBoxUsageSchema = z.record(z.string(), z.array(z.object({ id: z.string(), name: z.string() })));

export type MatchRow = z.infer<typeof matchRowSchema>;
export type CampaignInsightsData = z.infer<typeof campaignInsightsSchema>;
export type CampaignRun = z.infer<typeof campaignRunSchema>;
