import { z } from "zod";
import { CAMPAIGN_TYPE_KEYS } from "@/config/campaign-types";
import { CAMPAIGN_STATUSES } from "@/config/constants";
import { keysOf } from "@/lib/utils/enum";
import { criteriaSchema } from "./criteria";

export const campaignTypeSchema = z.enum(CAMPAIGN_TYPE_KEYS);
export const campaignStatusSchema = z.enum(keysOf(CAMPAIGN_STATUSES));
export const matchStatusSchema = z.enum(["strong", "possible", "ncq"]);

const isoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date.");

/** Step 1 of the wizard. */
export const campaignDetailsSchema = z.object({
  name: z.string().trim().min(3, "Use at least 3 characters.").max(90, "Keep it under 90 characters."),
  type: campaignTypeSchema,
  ownerId: z.string().min(1, "Choose an owner."),
  startDate: isoDay,
  endDate: isoDay,
  targetCount: z
    .number({ error: "Enter a number." })
    .int("Use a whole number.")
    .min(1, "Target at least 1 profile.")
    .max(25000, "That's more than the whole profile base."),
  description: z.string().trim().max(500, "Keep it under 500 characters."),
  /** Overrides the global Strong Match threshold for this campaign; null = use the default. */
  strongThreshold: z
    .number({ error: "Enter a percentage." })
    .int("Use a whole number.")
    .min(50, "Use 50% or more.")
    .max(100, "Use 100% or less.")
    .nullable(),
});

export const recruitedExclusionModeSchema = z.enum(["off", "any_active", "selected"]);

/**
 * Leaves out profiles that are already in the pool (Strong or Possible) of
 * another active campaign. "selected" limits that to specific campaigns.
 */
export const recruitedExclusionSchema = z
  .object({ mode: recruitedExclusionModeSchema, campaignIds: z.array(z.string()) })
  // On the object itself, not campaignIds: the form registers excludeRecruited as one field.
  .refine((value) => value.mode !== "selected" || value.campaignIds.length > 0, {
    message: "Choose at least one campaign.",
  });

/** Matching options, set next to the criteria in step 2 of the wizard. */
export const campaignMatchingSchema = z.object({
  /** Count Preferred criteria with missing data as met toward the Strong Match threshold. */
  includeMissingFields: z.boolean(),
  excludeRecruited: recruitedExclusionSchema,
});

export const DEFAULT_MATCHING_OPTIONS: z.infer<typeof campaignMatchingSchema> = {
  includeMissingFields: false,
  excludeRecruited: { mode: "off", campaignIds: [] },
};

/** Step 3 of the wizard. An empty `dripSequenceId` means "one email": the template is sent once, with no follow-ups. */
export const campaignContentSchema = z.object({
  templateId: z.string(),
  dripSequenceId: z.string(),
});

/** How the campaign emails people (form only; saved as whether `dripSequenceId` is set). */
export const EMAIL_MODES = ["single", "sequence"] as const;

const campaignDatesSchema = campaignDetailsSchema.pick({ startDate: true, endDate: true });

export const campaignFormSchema = campaignDetailsSchema
  .extend(campaignContentSchema.shape)
  .extend(campaignMatchingSchema.shape)
  .extend({ criteria: criteriaSchema, emailMode: z.enum(EMAIL_MODES) })
  .refine((value) => value.endDate >= value.startDate, {
    path: ["endDate"],
    message: "End date must be on or after the start date.",
    // Run even while other steps (e.g. criteria) are still incomplete.
    when: (payload) => campaignDatesSchema.safeParse(payload.value).success,
  })
  // One email needs a template; a sequence needs a sequence (its steps bring their own templates).
  .refine((value) => value.emailMode !== "single" || value.templateId.length > 0, {
    path: ["templateId"],
    message: "Choose an email template.",
    when: () => true,
  })
  .refine((value) => value.emailMode !== "sequence" || value.dripSequenceId.length > 0, {
    path: ["dripSequenceId"],
    message: "Choose an email sequence.",
    when: () => true,
  });

export const campaignSchema = campaignDetailsSchema
  .extend(campaignContentSchema.shape)
  .extend(campaignMatchingSchema.shape)
  .extend({
    id: z.string(),
    criteria: criteriaSchema,
    status: campaignStatusSchema,
    createdAt: z.string(),
    updatedAt: z.string(),
    lastRunAt: z.string().nullable(),
  });

/** A manual status set by a user on one profile inside one campaign. */
export const resultOverrideSchema = z.object({
  status: matchStatusSchema,
  by: z.string(),
  at: z.string(),
});

export const setResultOverrideSchema = z.object({
  campaignId: z.string().min(1),
  profileId: z.string().min(1),
  /** null clears the override and returns to the computed status. */
  status: matchStatusSchema.nullable(),
});

export const updateCampaignStatusSchema = z.object({ id: z.string().min(1), status: campaignStatusSchema });

export const campaignFiltersSchema = z.object({
  type: z.array(campaignTypeSchema),
  status: z.array(campaignStatusSchema),
});

export const saveCampaignSchema = z.object({
  id: z.string().optional(),
  intent: z.enum(["draft", "run"]),
  values: campaignFormSchema,
});
