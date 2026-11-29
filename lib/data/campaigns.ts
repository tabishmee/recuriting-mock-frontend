import { cache } from "react";
import { campaignsApi, type Actor } from "@/lib/api/campaigns";
import type { MatchSummary } from "@/lib/matching/types";
import type { Campaign, CampaignFilters, CampaignFormValues, CampaignStatus, MatchStatus, Page, ResultOverride, SortParam } from "@/lib/types";
import { live, orNull } from "./live";
import { listUserOptions } from "./users";

export type CampaignListItem = Pick<
  Campaign,
  "id" | "name" | "type" | "status" | "ownerId" | "createdAt" | "lastRunAt" | "targetCount"
> & { ownerName: string; counts: MatchSummary };

export type CampaignQuery = { page: number; pageSize: number; filters: CampaignFilters; sort: SortParam };

export async function listCampaigns(query: CampaignQuery): Promise<Page<CampaignListItem>> {
  const { data, meta } = await live(() => campaignsApi.list(query));
  return { rows: data, total: meta.total, page: meta.page, pageSize: meta.pageSize };
}

export async function getRecentCampaigns(limit: number): Promise<CampaignListItem[]> {
  return live(() => campaignsApi.recent(limit));
}

/** Shared by the layout, header and tabs of one request, so it is fetched once. */
export const getCampaign = cache(async (id: string): Promise<Campaign | null> => orNull(() => campaignsApi.get(id)));

const getDirectory = cache(async () => live(() => campaignsApi.directory()));

/** Owner names come from the team (active people); anyone else shows as unassigned. */
export async function getCampaignOwnerName(ownerId: string): Promise<string> {
  return (await listUserOptions()).find((user) => user.id === ownerId)?.name ?? "Unassigned";
}

export async function getCampaignNames(): Promise<Record<string, string>> {
  return Object.fromEntries((await getDirectory()).campaigns.map((campaign) => [campaign.id, campaign.name]));
}

export async function countActiveCampaigns(): Promise<number> {
  return (await getDirectory()).active;
}

/** Active campaigns a campaign can exclude candidates from; never the campaign itself. */
export async function listRecruitingCampaigns(exceptId?: string) {
  return (await getDirectory()).campaigns
    .filter((campaign) => campaign.status === "active" && campaign.id !== exceptId)
    .map(({ id, name }) => ({ id, name }));
}

/** Creates or updates a campaign. "run" activates it and records a matching run. */
export async function saveCampaign(
  values: CampaignFormValues,
  options: { id?: string; intent: "draft" | "run"; actor: Actor },
): Promise<Campaign> {
  // "One email" is saved as no sequence (the API ignores `emailMode` itself).
  const saved = values.emailMode === "single" ? { ...values, dripSequenceId: "" } : values;
  const body = { values: saved, intent: options.intent, actor: options.actor, ownerName: await getCampaignOwnerName(values.ownerId) };
  return options.id ? campaignsApi.update(options.id, body) : campaignsApi.create(body);
}

export async function updateCampaignStatus(id: string, status: CampaignStatus, actor: Actor): Promise<Campaign | null> {
  return orNull(() => campaignsApi.setStatus(id, status, actor));
}

/** Removes a campaign with its runs and manual statuses. False when it was already gone. */
export async function deleteCampaign(id: string): Promise<boolean> {
  return (await orNull(async () => (await campaignsApi.remove(id), true))) ?? false;
}

/** Sets or clears (status = null) a manual status for one profile in one campaign. */
export async function setResultOverride(
  campaignId: string,
  profileId: string,
  status: MatchStatus | null,
  actor: Actor,
): Promise<ResultOverride | null> {
  return campaignsApi.setOverride(campaignId, profileId, status, actor);
}

export async function runCampaignMatching(id: string, actor: Actor): Promise<Campaign | null> {
  return orNull(() => campaignsApi.run(id, actor));
}
