"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { authorize } from "@/lib/auth/current-user";
import { getCampaign } from "@/lib/data/campaigns";
import {
  cancelScheduledEmails,
  getEmailBatch,
  getEmailStatus,
  listEmailBatches,
  getEmailSummary,
  previewCampaignEmail,
  refreshEmailEvents,
  sendCampaignEmail,
  setCampaignEmailPaused,
  type EmailBatch,
  type EmailPreview,
  type EmailStatus,
  type SendResult,
} from "@/lib/data/email";
import { sendTargetSchema } from "@/lib/schemas/email-api";
import type { ActionResult, CampaignStatus } from "@/lib/types";
import { asActor, callApi, fail, invalidateAll, ok, parseInput } from "./helpers";

const campaignIdSchema = z.string().min(1).max(64);

export type SendDialogData = {
  status: EmailStatus;
  campaignStatus: CampaignStatus;
  paused: boolean;
  preview: EmailPreview | null;
  /** Why there is no preview (e.g. no template on the campaign). */
  previewError: string | null;
};

/** Everything the Send email dialog shows: test/live mode, the sequence and a rendered first email. */
export async function loadSendDialogAction(campaignId: string): Promise<ActionResult<SendDialogData>> {
  const parsed = parseInput(campaignIdSchema, campaignId);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("email.send");
  if (!auth.ok) return auth;
  const loaded = await callApi(() => Promise.all([getEmailStatus(), getCampaign(parsed.data), getEmailSummary(parsed.data)]));
  if (!loaded.ok) return loaded;
  const [status, campaign, summary] = loaded.data;
  if (!campaign) return fail("That campaign no longer exists.");
  const preview = await callApi(() => previewCampaignEmail(parsed.data));
  return ok({
    status,
    campaignStatus: campaign.status,
    paused: summary?.paused ?? false,
    preview: preview.ok ? preview.data : null,
    previewError: preview.ok ? null : preview.error,
  });
}

const sendInput = z.object({ campaignId: campaignIdSchema, target: sendTargetSchema });

/** Starts the campaign's sequence for a results tab or the selected profiles. Nobody is emailed twice. */
export async function sendCampaignEmailAction(input: z.input<typeof sendInput>): Promise<ActionResult<SendResult>> {
  const parsed = parseInput(sendInput, input);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("email.send");
  if (!auth.ok) return auth;
  const result = await callApi(() => sendCampaignEmail(parsed.data.campaignId, parsed.data.target, asActor(auth.user)));
  if (result.ok) invalidateAll();
  return result;
}

/** Progress of one send (polled by the send dialog while the worker schedules it). */
export async function getEmailBatchAction(campaignId: string, batchId: string): Promise<ActionResult<EmailBatch | null>> {
  const parsed = parseInput(z.object({ campaignId: campaignIdSchema, batchId: z.string().uuid() }), { campaignId, batchId });
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("email.send");
  if (!auth.ok) return auth;
  return callApi(() => getEmailBatch(parsed.data.campaignId, parsed.data.batchId));
}

/** Sends still being prepared for a campaign (the Email tab polls this while any are running). */
export async function listActiveEmailBatchesAction(campaignId: string): Promise<ActionResult<EmailBatch[]>> {
  const parsed = parseInput(campaignIdSchema, campaignId);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize();
  if (!auth.ok) return auth;
  return callApi(async () => (await listEmailBatches(parsed.data)).filter((batch) => batch.status === "queued" || batch.status === "running"));
}

export async function setEmailPausedAction(campaignId: string, paused: boolean): Promise<ActionResult<null>> {
  const parsed = parseInput(campaignIdSchema, campaignId);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("email.send");
  if (!auth.ok) return auth;
  const result = await callApi(() => setCampaignEmailPaused(parsed.data, paused === true));
  if (!result.ok) return result;
  refresh();
  return ok(null);
}

/** Cancels every email still waiting to go out in this campaign. */
export async function cancelScheduledEmailsAction(campaignId: string): Promise<ActionResult<number>> {
  const parsed = parseInput(campaignIdSchema, campaignId);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("email.send");
  if (!auth.ok) return auth;
  const result = await callApi(() => cancelScheduledEmails(parsed.data));
  if (result.ok) refresh();
  return result;
}

/** Pulls the latest opens and clicks now, then re-renders the page. */
export async function refreshEmailTrackingAction(): Promise<ActionResult<number>> {
  const auth = await authorize("email.send");
  if (!auth.ok) return auth;
  const result = await callApi(() => refreshEmailEvents());
  if (result.ok) refresh();
  return result;
}
