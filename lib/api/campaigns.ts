import "server-only";
import { z } from "zod";
import { campaignSchema, resultOverrideSchema } from "@/lib/schemas/campaign";
import {
  campaignBoardSchema,
  campaignDirectorySchema,
  campaignExportSchema,
  campaignInsightsSchema,
  campaignListItemSchema,
  campaignResultsSchema,
  campaignRunSchema,
  matchSummarySchema,
  presetSummarySchema,
  searchBoxDeleteSchema,
  searchBoxTestSchema,
  searchBoxUsageSchema,
} from "@/lib/schemas/campaign-api";
import { fieldDefinitionSchema } from "@/lib/schemas/field";
import { filterPresetSchema } from "@/lib/schemas/filter-preset";
import { dataSchema, paginatedSchema } from "@/lib/schemas/profile-api";
import { searchBoxSchema } from "@/lib/schemas/search-box";
import { emailAccountSchema, generalSettingsSchema } from "@/lib/schemas/settings";
import type {
  CampaignFilters,
  CampaignFormValues,
  CampaignStatus,
  CriteriaGroup,
  FilterPresetFormValues,
  GeneralSettings,
  MatchStatus,
  RecruitedExclusion,
  SearchBoxFormValues,
  SortParam,
} from "@/lib/types";
import { api } from "./server";

/** Who made a change; the API records it. */
export type Actor = { id: string; name: string };

export type MatchingInput = {
  criteria: CriteriaGroup;
  strongThreshold: number | null;
  includeMissingFields: boolean;
  excludeRecruited: RecruitedExclusion;
  campaignId?: string;
};

export type SaveCampaignBody = { values: CampaignFormValues; intent: "draft" | "run"; ownerName: string; actor: Actor };
export type ResultsParams = { tab: string; page: number; pageSize: number; sort: SortParam };

const id = encodeURIComponent;
const nothing = z.undefined();
const campaign = dataSchema(campaignSchema);
const summary = dataSchema(matchSummarySchema);
const preset = dataSchema(filterPresetSchema);
const searchBox = dataSchema(searchBoxSchema);
const settings = dataSchema(generalSettingsSchema);
const sorting = (sort: SortParam) => ({ sort: sort?.id, direction: sort ? (sort.desc ? "desc" : "asc") : undefined });

export const campaignsApi = {
  list: ({ page, pageSize, filters, sort }: { page: number; pageSize: number; filters: CampaignFilters; sort: SortParam }) =>
    api.get("/campaigns", { schema: paginatedSchema(campaignListItemSchema), query: { page, pageSize, ...filters, ...sorting(sort) } }),

  recent: async (limit: number) =>
    (await api.get("/campaigns/recent", { schema: dataSchema(z.array(campaignListItemSchema)), query: { limit } })).data,

  directory: async () => (await api.get("/campaigns/directory", { schema: dataSchema(campaignDirectorySchema) })).data,

  get: async (campaignId: string) => (await api.get(`/campaigns/${id(campaignId)}`, { schema: campaign })).data,

  create: async (body: SaveCampaignBody) => (await api.post("/campaigns", { schema: campaign, body })).data,

  update: async (campaignId: string, body: SaveCampaignBody) => (await api.put(`/campaigns/${id(campaignId)}`, { schema: campaign, body })).data,

  remove: (campaignId: string) => api.delete(`/campaigns/${id(campaignId)}`, { schema: nothing }),

  setStatus: async (campaignId: string, status: CampaignStatus, actor: Actor) =>
    (await api.patch(`/campaigns/${id(campaignId)}/status`, { schema: campaign, body: { status, actor } })).data,

  run: async (campaignId: string, actor: Actor) => (await api.post(`/campaigns/${id(campaignId)}/run`, { schema: campaign, body: { actor } })).data,

  summary: async (campaignId: string) => (await api.get(`/campaigns/${id(campaignId)}/summary`, { schema: summary })).data,

  insights: async (campaignId: string) =>
    (await api.get(`/campaigns/${id(campaignId)}/insights`, { schema: dataSchema(campaignInsightsSchema) })).data,

  results: (campaignId: string, { tab, page, pageSize, sort }: ResultsParams) =>
    api.get(`/campaigns/${id(campaignId)}/results`, { schema: campaignResultsSchema, query: { tab, page, pageSize, ...sorting(sort) } }),

  board: async (campaignId: string, perColumn: number) =>
    (await api.get(`/campaigns/${id(campaignId)}/board`, { schema: dataSchema(campaignBoardSchema), query: { perColumn } })).data,

  export: async (campaignId: string, tab: string) =>
    (
      await api.get(`/campaigns/${id(campaignId)}/export`, {
        schema: dataSchema(campaignExportSchema),
        query: { tab },
        // Exports can be every profile in the database, so they get longer than the default limit.
        signal: AbortSignal.timeout(90_000),
      })
    ).data,

  runs: async (campaignId: string) =>
    (await api.get(`/campaigns/${id(campaignId)}/runs`, { schema: dataSchema(z.array(campaignRunSchema)) })).data,

  recentRuns: async (limit: number) =>
    (await api.get("/campaigns/runs", { schema: dataSchema(z.array(campaignRunSchema)), query: { limit } })).data,

  setOverride: async (campaignId: string, profileId: string, status: MatchStatus | null, actor: Actor) =>
    (
      await api.put(`/campaigns/${id(campaignId)}/overrides/${id(profileId)}`, {
        schema: dataSchema(resultOverrideSchema.nullable()),
        body: { status, actor },
      })
    ).data,

  estimate: async (body: MatchingInput) => (await api.post("/matching/estimate", { schema: summary, body })).data,
};

export const filterPresetsApi = {
  list: async () => (await api.get("/filter-presets", { schema: dataSchema(z.array(filterPresetSchema)) })).data,

  summaries: async () =>
    (await api.get("/filter-presets", { schema: dataSchema(z.array(presetSummarySchema)), query: { summary: true } })).data,

  get: async (presetId: string) => (await api.get(`/filter-presets/${id(presetId)}`, { schema: preset })).data,

  summary: async (presetId: string) =>
    (await api.get(`/filter-presets/${id(presetId)}`, { schema: dataSchema(presetSummarySchema), query: { summary: true } })).data,

  create: async (values: FilterPresetFormValues, actor: Actor) =>
    (await api.post("/filter-presets", { schema: preset, body: { values, actor } })).data,

  update: async (presetId: string, values: FilterPresetFormValues, actor: Actor) =>
    (await api.put(`/filter-presets/${id(presetId)}`, { schema: preset, body: { values, actor } })).data,

  duplicate: async (presetId: string, actor: Actor) =>
    (await api.post(`/filter-presets/${id(presetId)}/duplicate`, { schema: preset, body: { actor } })).data,

  remove: (presetId: string) => api.delete(`/filter-presets/${id(presetId)}`, { schema: nothing }),
};

export const searchBoxesApi = {
  list: async () => (await api.get("/search-boxes", { schema: dataSchema(z.array(searchBoxSchema)) })).data,

  usage: async () => (await api.get("/search-boxes/usage", { schema: dataSchema(searchBoxUsageSchema) })).data,

  create: async (values: SearchBoxFormValues) => (await api.post("/search-boxes", { schema: searchBox, body: values })).data,

  update: async (boxId: string, values: SearchBoxFormValues) =>
    (await api.put(`/search-boxes/${id(boxId)}`, { schema: searchBox, body: values })).data,

  remove: async (boxId: string) => (await api.delete(`/search-boxes/${id(boxId)}`, { schema: dataSchema(searchBoxDeleteSchema) })).data,

  test: async (body: Pick<SearchBoxFormValues, "terms" | "fields">) =>
    (await api.post("/search-boxes/test", { schema: dataSchema(searchBoxTestSchema), body })).data,
};

export const criteriaApi = {
  fields: async () => (await api.get("/criteria/fields", { schema: dataSchema(z.array(fieldDefinitionSchema)) })).data,

  setFilterable: async (key: string, filterable: boolean) =>
    (await api.patch(`/criteria/fields/${id(key)}`, { schema: dataSchema(fieldDefinitionSchema), body: { filterable } })).data,
};

export const settingsApi = {
  general: async () => (await api.get("/settings/general", { schema: settings })).data,

  saveGeneral: async (values: GeneralSettings, updatedBy: string) =>
    (await api.put("/settings/general", { schema: settings, body: { values, updatedBy } })).data,

  email: async () => (await api.get("/settings/email", { schema: dataSchema(emailAccountSchema) })).data,
};
