import type { z } from "zod";
import type { Actor } from "@/lib/api/campaigns";
import { ApiError } from "@/lib/api/client";
import { emailApi, type RecipientParams } from "@/lib/api/email";
import type {
  emailPreviewSchema,
  emailStatusSchema,
  emailSummarySchema,
  recipientRowSchema,
  emailBatchSchema,
  emailRunDetailSchema,
  emailRunSchema,
  sendCountsSchema,
  sendResultSchema,
  sendTargetSchema,
} from "@/lib/schemas/email-api";
import type { Page } from "@/lib/types";
import { live, orNull } from "./live";

export type EmailStatus = z.infer<typeof emailStatusSchema>;
export type EmailSummary = z.infer<typeof emailSummarySchema>;
export type EmailRecipient = z.infer<typeof recipientRowSchema>;
export type EmailPreview = z.infer<typeof emailPreviewSchema>;
export type SendResult = z.infer<typeof sendResultSchema>;
export type EmailBatch = z.infer<typeof emailBatchSchema>;
export type EmailRun = z.infer<typeof emailRunSchema>;
export type EmailRunDetail = z.infer<typeof emailRunDetailSchema>;
export type SendCounts = z.infer<typeof sendCountsSchema>;
export type SendTarget = z.infer<typeof sendTargetSchema>;
export type RecipientQuery = RecipientParams;

export async function getEmailStatus(): Promise<EmailStatus> {
  return live(() => emailApi.status());
}

export async function getEmailSummary(campaignId: string): Promise<EmailSummary | null> {
  return orNull(() => emailApi.summary(campaignId));
}

export async function listEmailRecipients(campaignId: string, query: RecipientQuery): Promise<Page<EmailRecipient>> {
  const { data, meta } = await live(() => emailApi.recipients(campaignId, query));
  return { rows: data, total: meta.total, page: meta.page, pageSize: meta.pageSize };
}

/** The first email of the campaign's sequence, rendered for a test profile. */
export async function previewCampaignEmail(campaignId: string, stepIndex = 0): Promise<EmailPreview> {
  return emailApi.preview(campaignId, { stepIndex });
}

export async function sendCampaignEmail(campaignId: string, target: SendTarget, actor: Actor): Promise<SendResult> {
  return emailApi.send(campaignId, target, actor);
}

export async function getEmailBatch(campaignId: string, batchId: string): Promise<EmailBatch | null> {
  return orNull(() => emailApi.batch(campaignId, batchId));
}

/** The campaign's latest send requests (any still running show on the Email tab). */
export async function listEmailBatches(campaignId: string): Promise<EmailBatch[]> {
  // Only a progress hint: an API failure (e.g. before the API's migration has run) never breaks the Email tab.
  try {
    return await live(() => emailApi.batches(campaignId));
  } catch (error) {
    if (error instanceof ApiError) return [];
    throw error;
  }
}

/** The campaign's email runs, newest first; null when the API can't provide them (e.g. before its migration has run). */
export async function listEmailRuns(campaignId: string): Promise<EmailRun[] | null> {
  try {
    return await live(() => emailApi.runs(campaignId));
  } catch (error) {
    if (error instanceof ApiError) return null;
    throw error;
  }
}

export async function getEmailRun(campaignId: string, key: string): Promise<EmailRunDetail | null> {
  try {
    return await live(() => emailApi.run(campaignId, key));
  } catch (error) {
    if (error instanceof ApiError) return null;
    throw error;
  }
}

export async function setCampaignEmailPaused(campaignId: string, paused: boolean): Promise<void> {
  await (paused ? emailApi.pause(campaignId) : emailApi.resume(campaignId));
}

export async function cancelScheduledEmails(campaignId: string): Promise<number> {
  return (await emailApi.cancel(campaignId)).cancelled;
}

/** Pulls the latest opens, clicks and deliveries from the email provider now. */
export async function refreshEmailEvents(): Promise<number> {
  return (await emailApi.refreshEvents()).applied;
}
