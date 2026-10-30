"use server";

import { z } from "zod";
import { estimateCriteria } from "@/lib/data/campaign-results";
import {
  runCampaignMatching,
  saveCampaign,
  saveCriteriaTemplate,
  setResultOverride,
  updateCampaignStatus,
} from "@/lib/data/campaigns";
import { getCurrentUser } from "@/lib/auth/current-user";
import type { MatchSummary } from "@/lib/matching/types";
import { saveCampaignSchema, setResultOverrideSchema, updateCampaignStatusSchema } from "@/lib/schemas/campaign";
import { criteriaSchema, saveCriteriaTemplateSchema } from "@/lib/schemas/criteria";
import type { ActionResult, Campaign, CriteriaTemplate, ResultOverride } from "@/lib/types";
import { fail, invalidateAll, ok, parseInput } from "./helpers";

export async function saveCampaignAction(input: z.input<typeof saveCampaignSchema>): Promise<ActionResult<Campaign>> {
  const parsed = parseInput(saveCampaignSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const user = await getCurrentUser();
  const campaign = await saveCampaign(parsed.data.values, {
    id: parsed.data.id,
    intent: parsed.data.intent,
    triggeredBy: user.name,
  });
  invalidateAll();
  return ok(campaign);
}

export async function runMatchingAction(campaignId: string): Promise<ActionResult<Campaign>> {
  const parsed = parseInput(z.string().min(1), campaignId);
  if (!parsed.success) return fail(parsed.error);
  const user = await getCurrentUser();
  const campaign = await runCampaignMatching(parsed.data, user.name);
  if (!campaign) return fail("That campaign no longer exists.");
  invalidateAll();
  return ok(campaign);
}

const estimateSchema = z.object({ criteria: criteriaSchema, threshold: z.number().int().min(50).max(100).optional() });

export async function estimateCriteriaAction(input: z.input<typeof estimateSchema>): Promise<ActionResult<MatchSummary>> {
  const parsed = parseInput(estimateSchema, input);
  if (!parsed.success) return fail(parsed.error);
  return ok(await estimateCriteria(parsed.data.criteria, parsed.data.threshold));
}

export async function updateCampaignStatusAction(
  input: z.input<typeof updateCampaignStatusSchema>,
): Promise<ActionResult<Campaign>> {
  const parsed = parseInput(updateCampaignStatusSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const campaign = await updateCampaignStatus(parsed.data.id, parsed.data.status);
  if (!campaign) return fail("That campaign no longer exists.");
  invalidateAll();
  return ok(campaign);
}

export async function setResultOverrideAction(
  input: z.input<typeof setResultOverrideSchema>,
): Promise<ActionResult<ResultOverride | null>> {
  const parsed = parseInput(setResultOverrideSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const user = await getCurrentUser();
  const override = await setResultOverride(parsed.data.campaignId, parsed.data.profileId, parsed.data.status, user.name);
  invalidateAll();
  return ok(override);
}

export async function saveCriteriaTemplateAction(
  input: z.input<typeof saveCriteriaTemplateSchema>,
): Promise<ActionResult<CriteriaTemplate>> {
  const parsed = parseInput(saveCriteriaTemplateSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const template = await saveCriteriaTemplate(parsed.data.name, parsed.data.criteria);
  invalidateAll();
  return ok(template);
}
