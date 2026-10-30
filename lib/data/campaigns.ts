import { createMockId, type MockDatabase } from "@/lib/mock/store";
import type {
  Campaign,
  CampaignFilters,
  CampaignFormValues,
  CampaignStatus,
  CriteriaGroup,
  CriteriaTemplate,
  MatchStatus,
  Page,
  ResultOverride,
  SortParam,
} from "@/lib/types";
import type { MatchSummary } from "@/lib/matching/types";
import { now } from "@/lib/utils/clock";
import { compareBy, paginate, readDb, writeDb } from "./db";
import { summarizeCampaign } from "./matching-service";
import { recordMatchingRun } from "./runs";

export type CampaignListItem = Pick<
  Campaign,
  "id" | "name" | "type" | "status" | "ownerId" | "createdAt" | "lastRunAt" | "targetCount"
> & { ownerName: string; counts: MatchSummary };

export type CampaignQuery = { page: number; pageSize: number; filters: CampaignFilters; sort: SortParam };

function toListItem(db: MockDatabase, campaign: Campaign): CampaignListItem {
  const owner = db.users.find((user) => user.id === campaign.ownerId);
  return {
    id: campaign.id,
    name: campaign.name,
    type: campaign.type,
    status: campaign.status,
    ownerId: campaign.ownerId,
    ownerName: owner?.name ?? "Unassigned",
    createdAt: campaign.createdAt,
    lastRunAt: campaign.lastRunAt,
    targetCount: campaign.targetCount,
    counts: summarizeCampaign(db, campaign),
  };
}

const SORTABLE: Record<string, (item: CampaignListItem) => string | number | null> = {
  name: (item) => item.name,
  type: (item) => item.type,
  status: (item) => item.status,
  ownerName: (item) => item.ownerName,
  createdAt: (item) => item.createdAt,
  strong: (item) => item.counts.strong,
  possible: (item) => item.counts.possible,
  ncq: (item) => item.counts.ncq,
};

export async function listCampaigns(query: CampaignQuery): Promise<Page<CampaignListItem>> {
  return readDb((db) => {
    const { type, status } = query.filters;
    const items = db.campaigns
      .filter((campaign) => (!type.length || type.includes(campaign.type)) && (!status.length || status.includes(campaign.status)))
      .map((campaign) => toListItem(db, campaign));
    const sorter = query.sort ? SORTABLE[query.sort.id] : undefined;
    items.sort(sorter && query.sort ? compareBy(sorter, query.sort.desc) : compareBy((item) => item.createdAt, true));
    return paginate(items, query.page, query.pageSize);
  });
}

export async function getRecentCampaigns(limit: number): Promise<CampaignListItem[]> {
  return readDb((db) =>
    [...db.campaigns]
      .sort(compareBy((campaign) => campaign.updatedAt, true))
      .slice(0, limit)
      .map((campaign) => toListItem(db, campaign)),
  );
}

export async function getCampaign(id: string): Promise<Campaign | null> {
  return readDb((db) => db.campaigns.find((campaign) => campaign.id === id) ?? null);
}

export async function getCampaignOwnerName(ownerId: string): Promise<string> {
  return readDb((db) => db.users.find((user) => user.id === ownerId)?.name ?? "Unassigned");
}

export async function countActiveCampaigns(): Promise<number> {
  return readDb((db) => db.campaigns.filter((campaign) => campaign.status === "active").length);
}

/** Creates or updates a campaign. "run" activates it and records a matching run. */
export async function saveCampaign(
  values: CampaignFormValues,
  options: { id?: string; intent: "draft" | "run"; triggeredBy: string },
): Promise<Campaign> {
  return writeDb((db) => {
    const timestamp = now().toISOString();
    const existing = options.id ? db.campaigns.find((campaign) => campaign.id === options.id) : undefined;
    const campaign: Campaign = {
      ...values,
      id: existing?.id ?? createMockId("cmp"),
      status: options.intent === "run" ? "active" : (existing?.status ?? "draft"),
      createdAt: existing?.createdAt ?? timestamp,
      updatedAt: timestamp,
      lastRunAt: options.intent === "run" ? timestamp : (existing?.lastRunAt ?? null),
    };
    db.campaigns = existing
      ? db.campaigns.map((candidate) => (candidate.id === campaign.id ? campaign : candidate))
      : [campaign, ...db.campaigns];
    if (options.intent === "run") recordMatchingRun(db, campaign, options.triggeredBy);
    return campaign;
  });
}

export async function updateCampaignStatus(id: string, status: CampaignStatus): Promise<Campaign | null> {
  return writeDb((db) => {
    const campaign = db.campaigns.find((candidate) => candidate.id === id);
    if (!campaign) return null;
    campaign.status = status;
    campaign.updatedAt = now().toISOString();
    return campaign;
  });
}

/** Sets or clears (status = null) a manual status for one profile in one campaign. */
export async function setResultOverride(
  campaignId: string,
  profileId: string,
  status: MatchStatus | null,
  by: string,
): Promise<ResultOverride | null> {
  return writeDb((db) => {
    const overrides = { ...(db.resultOverrides[campaignId] ?? {}) };
    if (status) overrides[profileId] = { status, by, at: now().toISOString() };
    else delete overrides[profileId];
    db.resultOverrides = { ...db.resultOverrides, [campaignId]: overrides };
    return overrides[profileId] ?? null;
  });
}

export async function runCampaignMatching(id: string, triggeredBy: string): Promise<Campaign | null> {
  return writeDb((db) => {
    const campaign = db.campaigns.find((candidate) => candidate.id === id);
    if (!campaign) return null;
    campaign.lastRunAt = now().toISOString();
    if (campaign.status === "draft") campaign.status = "active";
    recordMatchingRun(db, campaign, triggeredBy);
    return campaign;
  });
}

export async function listCriteriaTemplates(): Promise<CriteriaTemplate[]> {
  return readDb((db) => db.criteriaTemplates);
}

export async function saveCriteriaTemplate(name: string, criteria: CriteriaGroup): Promise<CriteriaTemplate> {
  return writeDb((db) => {
    const template: CriteriaTemplate = {
      id: createMockId("ct"),
      name,
      criteria,
      createdAt: now().toISOString(),
    };
    db.criteriaTemplates = [template, ...db.criteriaTemplates];
    return template;
  });
}
