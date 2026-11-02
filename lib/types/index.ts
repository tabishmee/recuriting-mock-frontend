/**
 * Domain types, inferred from the zod schemas so validation and typing never
 * drift apart. Import types from here, schemas from `@/lib/schemas/*`.
 */
import type { z } from "zod";
import type {
  campaignFiltersSchema,
  campaignFormSchema,
  campaignSchema,
  campaignStatusSchema,
  campaignTypeSchema,
  matchStatusSchema,
  recruitedExclusionModeSchema,
  recruitedExclusionSchema,
  resultOverrideSchema,
} from "@/lib/schemas/campaign";
import type {
  dripSequenceFormSchema,
  dripSequenceSchema,
  emailTemplateFormSchema,
  emailTemplateSchema,
  questionSchema,
  questionSetFormSchema,
  questionSetSchema,
} from "@/lib/schemas/content";
import type {
  importanceSchema,
  ruleSourceSchema,
  ruleValueSchema,
} from "@/lib/schemas/criteria";
import type { filterPresetFormSchema, filterPresetSchema } from "@/lib/schemas/filter-preset";
import type { fieldDefinitionSchema, fieldTypeSchema } from "@/lib/schemas/field";
import type {
  clientSchema,
  dataIssueSchema,
  profileFiltersSchema,
  profileSchema,
  profileStatusSchema,
} from "@/lib/schemas/profile";
import type { recordErrorSchema, runFiltersSchema, runSchema, runStatusSchema } from "@/lib/schemas/run";
import type { searchBoxFormSchema, searchBoxSchema } from "@/lib/schemas/search-box";
import type { generalSettingsSchema, inviteUserSchema, roleSchema, userSchema } from "@/lib/schemas/settings";

export type { CriteriaGroup, CriteriaNode, CriteriaRule } from "@/lib/schemas/criteria";
export type { SearchableField } from "@/lib/schemas/search-box";
export type { SortParam } from "@/lib/schemas/queries";

// Profiles & fields
export type Profile = z.infer<typeof profileSchema>;
export type ProfileStatus = z.infer<typeof profileStatusSchema>;
export type Client = z.infer<typeof clientSchema>;
export type DataIssue = z.infer<typeof dataIssueSchema>;
export type ProfileFilters = z.infer<typeof profileFiltersSchema>;
export type FieldDefinition = z.infer<typeof fieldDefinitionSchema>;
export type FieldType = z.infer<typeof fieldTypeSchema>;
export type FieldValue = string | number | boolean | string[] | null;

// Criteria
export type Importance = z.infer<typeof importanceSchema>;
export type RuleValue = z.infer<typeof ruleValueSchema>;
export type RuleSource = z.infer<typeof ruleSourceSchema>;
export type FilterPreset = z.infer<typeof filterPresetSchema>;
export type FilterPresetFormValues = z.infer<typeof filterPresetFormSchema>;

// Campaigns
export type Campaign = z.infer<typeof campaignSchema>;
export type CampaignType = z.infer<typeof campaignTypeSchema>;
export type CampaignStatus = z.infer<typeof campaignStatusSchema>;
export type CampaignFilters = z.infer<typeof campaignFiltersSchema>;
export type CampaignFormValues = z.infer<typeof campaignFormSchema>;
export type MatchStatus = z.infer<typeof matchStatusSchema>;
export type ResultOverride = z.infer<typeof resultOverrideSchema>;
export type RecruitedExclusion = z.infer<typeof recruitedExclusionSchema>;
export type RecruitedExclusionMode = z.infer<typeof recruitedExclusionModeSchema>;

// Search boxes
export type SearchBox = z.infer<typeof searchBoxSchema>;
export type SearchBoxFormValues = z.infer<typeof searchBoxFormSchema>;

// Content
export type EmailTemplate = z.infer<typeof emailTemplateSchema>;
export type EmailTemplateFormValues = z.infer<typeof emailTemplateFormSchema>;
export type Question = z.infer<typeof questionSchema>;
export type QuestionSet = z.infer<typeof questionSetSchema>;
export type QuestionSetFormValues = z.infer<typeof questionSetFormSchema>;
export type DripSequence = z.infer<typeof dripSequenceSchema>;
export type DripSequenceFormValues = z.infer<typeof dripSequenceFormSchema>;

// Runs
export type Run = z.infer<typeof runSchema>;
export type RunStatus = z.infer<typeof runStatusSchema>;
export type RunFilters = z.infer<typeof runFiltersSchema>;
export type RecordError = z.infer<typeof recordErrorSchema>;

// Settings
export type GeneralSettings = z.infer<typeof generalSettingsSchema>;
export type Role = z.infer<typeof roleSchema>;
export type User = z.infer<typeof userSchema>;
export type InviteUserValues = z.infer<typeof inviteUserSchema>;

// Shared shapes
export type Page<T> = { rows: T[]; total: number; page: number; pageSize: number };
export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string };
