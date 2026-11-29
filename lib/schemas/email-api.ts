import { z } from "zod";
import { dripStepSchema } from "./content";

export const RECIPIENT_STATUSES = ["responded", "bounced", "clicked", "opened", "delivered", "sent", "scheduled", "blocked", "failed", "cancelled"] as const;
export const RECIPIENT_FILTERS = ["all", "scheduled", "sent", "delivered", "opened", "not_opened", "clicked", "bounced", "failed", "blocked", "cancelled"] as const;
export const RESPONSE_FILTERS = ["all", "interested", "not_interested", "none"] as const;
export const SEND_TABS = ["all", "strong", "possible", "review"] as const;

export const recipientStatusSchema = z.enum(RECIPIENT_STATUSES);
export const emailAnswerSchema = z.enum(["interested", "not_interested"]);
export const sendTabSchema = z.enum(SEND_TABS);

export const emailStatusSchema = z.object({
  mode: z.enum(["test", "live"]),
  testProfiles: z.array(z.object({ id: z.string(), name: z.string(), email: z.string().nullable(), allowed: z.boolean() })),
  sender: z.string().nullable(),
  brevoConfigured: z.boolean(),
  webhookConfigured: z.boolean(),
  workerEnabled: z.boolean(),
  queue: z.object({ redis: z.boolean(), waiting: z.number(), active: z.number(), failed: z.number() }),
});

export const emailStepSummarySchema = z.object({
  stepIndex: z.number(),
  label: z.string(),
  sent: z.number(),
  opened: z.number(),
  clicked: z.number(),
  pending: z.number(),
});

export const emailSummarySchema = z.object({
  recipients: z.number(),
  emailsSent: z.number(),
  delivered: z.number(),
  opened: z.number(),
  clicked: z.number(),
  bounced: z.number(),
  failed: z.number(),
  blocked: z.number(),
  pending: z.number(),
  interested: z.number(),
  notInterested: z.number(),
  nextSendAt: z.string().nullable(),
  paused: z.boolean(),
  steps: z.array(emailStepSummarySchema),
});

// Step statuses also include in-flight states (queued, sending), so they stay plain strings.
export const recipientStepSchema = z.object({
  stepIndex: z.number(),
  label: z.string(),
  status: z.string(),
  scheduledAt: z.string(),
  sentAt: z.string().nullable(),
  openedAt: z.string().nullable(),
  clickedAt: z.string().nullable(),
  openCount: z.number(),
  clickCount: z.number(),
  error: z.string().nullable(),
});

export const recipientRowSchema = z.object({
  profileId: z.string(),
  company: z.string(),
  state: z.string().nullable(),
  email: z.string(),
  status: recipientStatusSchema.catch("sent"),
  emailsSent: z.number(),
  opens: z.number(),
  clicks: z.number(),
  firstSentAt: z.string().nullable(),
  lastOpenedAt: z.string().nullable(),
  nextSendAt: z.string().nullable(),
  response: z
    .object({
      answer: emailAnswerSchema,
      at: z.string(),
      /** The set answered (null when the template asked none, or the set was deleted since). */
      questionSetName: z.string().nullable().default(null),
      answers: z
        .array(z.object({ questionId: z.string(), prompt: z.string(), answerType: z.string(), value: z.union([z.string(), z.number(), z.array(z.string())]) }))
        .default([]),
    })
    .nullable(),
  steps: z.array(recipientStepSchema),
});

export const sendCountsSchema = z.object({
  scheduled: z.number(),
  alreadyInSequence: z.number(),
  noEmail: z.number(),
  blockedByTestMode: z.number(),
  suppressed: z.number(),
  notFound: z.number(),
});

/** One "Send email" request; the API's worker schedules its profiles in the background. */
export const emailBatchSchema = z.object({
  id: z.string(),
  status: z.enum(["queued", "running", "done", "failed"]),
  target: z.union([z.object({ mode: z.literal("tab"), tab: z.string() }), z.object({ mode: z.literal("selected") })]),
  /** Known once the worker resolves who's in it. */
  total: z.number().nullable(),
  processed: z.number(),
  counts: sendCountsSchema.nullable(),
  error: z.string().nullable(),
  requestedBy: z.string(),
  createdAt: z.string(),
  finishedAt: z.string().nullable(),
});

export const sendResultSchema = emailBatchSchema.extend({ mode: z.enum(["test", "live"]) });

/** One "Send email" request and how it went, like a matching run (counts cover the follow-ups too). */
export const emailRunSchema = z.object({
  key: z.string(),
  startedAt: z.string(),
  finishedAt: z.string().nullable(),
  actor: z.string(),
  status: z.enum(["queued", "running", "done", "failed"]),
  target: z.union([z.object({ mode: z.literal("tab"), tab: z.string() }), z.object({ mode: z.literal("selected") })]).nullable(),
  total: z.number().nullable(),
  processed: z.number(),
  counts: sendCountsSchema.partial().nullable(),
  error: z.string().nullable(),
  recipients: z.number(),
  emailsSent: z.number(),
  delivered: z.number(),
  opened: z.number(),
  clicked: z.number(),
  interested: z.number(),
  notInterested: z.number(),
  issues: z.number(),
  pending: z.number(),
  firstSentAt: z.string().nullable(),
  lastActivityAt: z.string().nullable(),
});

export const emailRunDetailSchema = emailRunSchema.extend({
  steps: z.array(z.object({ stepIndex: z.number(), label: z.string(), sent: z.number(), delivered: z.number(), opened: z.number(), clicked: z.number(), pending: z.number(), stopped: z.number() })),
  issueRecipients: z.array(z.object({ profileId: z.string(), company: z.string(), email: z.string(), step: z.string(), status: z.string(), error: z.string().nullable() })),
});

export const emailPreviewSchema = z.object({
  subject: z.string(),
  html: z.string(),
  step: dripStepSchema,
  steps: z.array(dripStepSchema),
});

export const templateDeleteSchema = z.object({ deleted: z.boolean(), usedBy: z.array(z.string()) });

/** What the Send email button targets: a results tab, or the ticked rows. */
export const sendTargetSchema = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("tab"), tab: sendTabSchema }),
  z.object({ mode: z.literal("selected"), profileIds: z.array(z.string().min(1).max(120)).min(1).max(5000) }),
]);
