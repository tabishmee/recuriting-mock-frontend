import { addDays } from "date-fns";
import type { Campaign, CampaignFormValues } from "@/lib/types";
import { now } from "@/lib/utils/clock";
import { listCriteriaTemplates } from "./campaigns";
import { getContentOptions } from "./content";
import { listSearchBoxes } from "./search-boxes";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getFilterableFields, getGeneralSettings, listUsers } from "./settings";

/** Everything the campaign wizard needs, loaded in parallel. */
export async function getWizardData() {
  const [fields, searchBoxes, criteriaTemplates, content, users, settings] = await Promise.all([
    getFilterableFields(),
    listSearchBoxes(),
    listCriteriaTemplates(),
    getContentOptions(),
    listUsers(),
    getGeneralSettings(),
  ]);
  return {
    fields,
    searchBoxes,
    criteriaTemplates,
    content,
    owners: users.filter((user) => user.role !== "viewer").map(({ id, name }) => ({ id, name })),
    threshold: settings.strongMatchThreshold,
  };
}

const isoDay = (date: Date) => date.toISOString().slice(0, 10);

export async function getNewCampaignDefaults(): Promise<CampaignFormValues> {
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
    description: "",
    templateId: "",
    questionSetId: "",
    dripSequenceId: "",
    criteria: {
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
  const { templateId, questionSetId, dripSequenceId, criteria } = campaign;
  return {
    name, type, ownerId, startDate, endDate, targetCount, strongThreshold, description,
    templateId, questionSetId, dripSequenceId, criteria,
  };
}
