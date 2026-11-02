import { addDays } from "date-fns";
import { cloneWithNewIds } from "@/lib/matching/tree";
import { DEFAULT_MATCHING_OPTIONS } from "@/lib/schemas/campaign";
import type { Campaign, CampaignFormValues, FilterPreset } from "@/lib/types";
import { now } from "@/lib/utils/clock";
import { getContentOptions } from "./content";
import { readDb } from "./db";
import { listFilterPresets } from "./filter-presets";
import { listSearchBoxes } from "./search-boxes";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getFilterableFields, getGeneralSettings, listUsers } from "./settings";

/** Active campaigns a campaign can exclude candidates from; never the campaign itself. */
async function listRecruitingCampaigns(exceptId?: string) {
  return readDb((db) =>
    db.campaigns
      .filter((campaign) => campaign.status === "active" && campaign.id !== exceptId)
      .map(({ id, name }) => ({ id, name })),
  );
}

/** Everything the campaign wizard needs, loaded in parallel. Pass the id when editing. */
export async function getWizardData(campaignId?: string) {
  const [fields, searchBoxes, presets, content, users, settings, recruitingCampaigns] = await Promise.all([
    getFilterableFields(),
    listSearchBoxes(),
    listFilterPresets(),
    getContentOptions(),
    listUsers(),
    getGeneralSettings(),
    listRecruitingCampaigns(campaignId),
  ]);
  return {
    fields,
    searchBoxes,
    presets,
    recruitingCampaigns,
    content,
    owners: users.filter((user) => user.role !== "viewer").map(({ id, name }) => ({ id, name })),
    threshold: settings.strongMatchThreshold,
  };
}

const isoDay = (date: Date) => date.toISOString().slice(0, 10);

/** Blank form values, or prefilled with a copy of a preset's criteria. */
export async function getNewCampaignDefaults(preset?: FilterPreset | null): Promise<CampaignFormValues> {
  const [settings, user] = await Promise.all([getGeneralSettings(), getCurrentUser()]);
  const start = now();
  return {
    name: "",
    type: settings.defaultCampaignType,
    ownerId: user.id,
    startDate: isoDay(start),
    endDate: isoDay(addDays(start, 30)),
    targetCount: 100,
    strongThreshold: null,
    ...DEFAULT_MATCHING_OPTIONS,
    description: preset?.description ?? "",
    templateId: "",
    questionSetId: "",
    dripSequenceId: "",
    criteria: preset ? cloneWithNewIds(preset.criteria) : {
      id: "root",
      kind: "group",
      combinator: "and",
      children: [
        {
          id: "rule-1",
          kind: "rule",
          source: { type: "field", fieldKey: "" },
          operator: "is_any_of",
          value: { kind: "list", values: [] },
          importance: "required",
        },
      ],
    },
  };
}

export function toFormValues(campaign: Campaign): CampaignFormValues {
  const { name, type, ownerId, startDate, endDate, targetCount, strongThreshold, description } = campaign;
  const { templateId, questionSetId, dripSequenceId, criteria, includeMissingFields, excludeRecruited } = campaign;
  return {
    name, type, ownerId, startDate, endDate, targetCount, strongThreshold, description,
    templateId, questionSetId, dripSequenceId, criteria, includeMissingFields, excludeRecruited,
  };
}
