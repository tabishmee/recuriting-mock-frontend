"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { estimateMatching } from "@/lib/data/campaign-results";
import { deleteCampaign, runCampaignMatching, saveCampaign, setResultOverride, updateCampaignStatus } from "@/lib/data/campaigns";
import { authorize } from "@/lib/auth/current-user";
import type { MatchSummary } from "@/lib/matching/types";
import {
  campaignDetailsSchema,
  campaignMatchingSchema,
  saveCampaignSchema,
  setResultOverrideSchema,
  updateCampaignStatusSchema,
} from "@/lib/schemas/campaign";
import { criteriaSchema } from "@/lib/schemas/criteria";
import type { ActionResult, Campaign, ResultOverride } from "@/lib/types";
import { asActor, callApi, fail, invalidateAll, ok, parseInput } from "./helpers";

const GONE = "That campaign no longer exists.";

/** Refreshes every page after a successful write (counts change across many of them). */
function settled<T>(result: ActionResult<T>): ActionResult<T> {
  if (result.ok) invalidateAll();
  return result;
}

/** Turns a missing record (null) into a message. */
function found<T>(result: ActionResult<T | null>): ActionResult<T> {
  if (!result.ok) return result;
  return result.data === null ? fail(GONE) : { ok: true, data: result.data };
}

export async function saveCampaignAction(input: z.input<typeof saveCampaignSchema>): Promise<ActionResult<Campaign>> {
  const parsed = parseInput(saveCampaignSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("campaigns.manage");
  if (!auth.ok) return auth;
  const actor = asActor(auth.user);
  const { values, id, intent } = parsed.data;
  return settled(await callApi(() => saveCampaign(values, { id, intent, actor })));
}

export async function runMatchingAction(campaignId: string): Promise<ActionResult<Campaign>> {
  const parsed = parseInput(z.string().min(1), campaignId);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("campaigns.manage");
  if (!auth.ok) return auth;
  return settled(found(await callApi(() => runCampaignMatching(parsed.data, asActor(auth.user)))));
}

const estimateSchema = campaignMatchingSchema
  .extend(campaignDetailsSchema.pick({ strongThreshold: true }).shape)
  .extend({ criteria: criteriaSchema, campaignId: z.string().optional() });

export async function estimateMatchingAction(input: z.input<typeof estimateSchema>): Promise<ActionResult<MatchSummary>> {
  const parsed = parseInput(estimateSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("campaigns.manage");
  if (!auth.ok) return auth;
  return callApi(() => estimateMatching(parsed.data));
}

export async function updateCampaignStatusAction(
  input: z.input<typeof updateCampaignStatusSchema>,
): Promise<ActionResult<Campaign>> {
  const parsed = parseInput(updateCampaignStatusSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("campaigns.manage");
  if (!auth.ok) return auth;
  return settled(found(await callApi(() => updateCampaignStatus(parsed.data.id, parsed.data.status, asActor(auth.user)))));
}

/** Deletes a campaign. `leave` goes to the list afterwards, for when the campaign's own page is open. */
export async function deleteCampaignAction(campaignId: string, leave = false): Promise<ActionResult<null>> {
  const parsed = parseInput(z.string().min(1), campaignId);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("campaigns.manage");
  if (!auth.ok) return auth;
  const result = await callApi(() => deleteCampaign(parsed.data));
  if (!result.ok) return result;
  invalidateAll();
  if (leave) redirect("/campaigns");
  return result.data ? ok(null) : fail(GONE);
}

export async function setResultOverrideAction(
  input: z.input<typeof setResultOverrideSchema>,
): Promise<ActionResult<ResultOverride | null>> {
  const parsed = parseInput(setResultOverrideSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("campaigns.manage");
  if (!auth.ok) return auth;
  const { campaignId, profileId, status } = parsed.data;
  return settled(await callApi(() => setResultOverride(campaignId, profileId, status, asActor(auth.user))));
}
