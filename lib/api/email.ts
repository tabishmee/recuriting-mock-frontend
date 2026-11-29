import "server-only";
import { z } from "zod";
import { dripSequenceSchema, emailTemplateSchema, questionSetSchema } from "@/lib/schemas/content";
import {
  emailPreviewSchema,
  emailStatusSchema,
  emailSummarySchema,
  recipientRowSchema,
  RECIPIENT_FILTERS,
  RESPONSE_FILTERS,
  emailBatchSchema,
  emailRunDetailSchema,
  emailRunSchema,
  sendResultSchema,
  sendTargetSchema,
  templateDeleteSchema,
} from "@/lib/schemas/email-api";
import { dataSchema, paginatedSchema } from "@/lib/schemas/profile-api";
import type { DripSequenceFormValues, EmailTemplateFormValues, QuestionSetFormValues } from "@/lib/types";
import type { Actor } from "./campaigns";
import { api } from "./server";

export type RecipientParams = {
  page: number;
  pageSize: number;
  status: (typeof RECIPIENT_FILTERS)[number];
  response: (typeof RESPONSE_FILTERS)[number];
  search?: string;
};

const id = encodeURIComponent;
const template = dataSchema(emailTemplateSchema);
const sequence = dataSchema(dripSequenceSchema);
const questionSet = dataSchema(questionSetSchema);
const campaignEmail = (campaignId: string, path: string) => `/campaigns/${id(campaignId)}/email/${path}`;

export const contentApi = {
  templates: async () => (await api.get("/email/templates", { schema: dataSchema(z.array(emailTemplateSchema)) })).data,

  template: async (templateId: string) => (await api.get(`/email/templates/${id(templateId)}`, { schema: template })).data,

  createTemplate: async (values: EmailTemplateFormValues) => (await api.post("/email/templates", { schema: template, body: values })).data,

  updateTemplate: async (templateId: string, values: EmailTemplateFormValues) =>
    (await api.put(`/email/templates/${id(templateId)}`, { schema: template, body: values })).data,

  removeTemplate: async (templateId: string) =>
    (await api.delete(`/email/templates/${id(templateId)}`, { schema: dataSchema(templateDeleteSchema) })).data,

  questionSets: async () => (await api.get("/email/question-sets", { schema: dataSchema(z.array(questionSetSchema)) })).data,

  questionSet: async (setId: string) => (await api.get(`/email/question-sets/${id(setId)}`, { schema: questionSet })).data,

  createQuestionSet: async (values: QuestionSetFormValues) => (await api.post("/email/question-sets", { schema: questionSet, body: values })).data,

  updateQuestionSet: async (setId: string, values: QuestionSetFormValues) =>
    (await api.put(`/email/question-sets/${id(setId)}`, { schema: questionSet, body: values })).data,

  /** The recipient's answer page for these (unsaved) questions, as HTML. */
  previewQuestionSet: async (values: Pick<QuestionSetFormValues, "questions">) =>
    (await api.post("/email/question-sets/preview", { schema: dataSchema(z.object({ html: z.string(), questions: z.number() })), body: { questions: values.questions } })).data,

  sequences: async () => (await api.get("/email/sequences", { schema: dataSchema(z.array(dripSequenceSchema)) })).data,

  sequence: async (sequenceId: string) => (await api.get(`/email/sequences/${id(sequenceId)}`, { schema: sequence })).data,

  createSequence: async (values: DripSequenceFormValues) => (await api.post("/email/sequences", { schema: sequence, body: values })).data,

  updateSequence: async (sequenceId: string, values: DripSequenceFormValues) =>
    (await api.put(`/email/sequences/${id(sequenceId)}`, { schema: sequence, body: values })).data,

  removeSequence: async (sequenceId: string) =>
    (await api.delete(`/email/sequences/${id(sequenceId)}`, { schema: dataSchema(z.object({ deleted: z.boolean() })) })).data,
};

export const emailApi = {
  status: async () => (await api.get("/email/status", { schema: dataSchema(emailStatusSchema) })).data,

  refreshEvents: async () =>
    (await api.post("/email/events/refresh", { schema: dataSchema(z.object({ applied: z.number() })), body: {}, signal: AbortSignal.timeout(30_000) })).data,

  send: async (campaignId: string, target: z.infer<typeof sendTargetSchema>, actor: Actor) =>
    (await api.post(campaignEmail(campaignId, "send"), { schema: dataSchema(sendResultSchema), body: { target, actor }, signal: AbortSignal.timeout(20_000) })).data,

  batch: async (campaignId: string, batchId: string) =>
    (await api.get(campaignEmail(campaignId, `batches/${id(batchId)}`), { schema: dataSchema(emailBatchSchema) })).data,

  runs: async (campaignId: string) => (await api.get(campaignEmail(campaignId, "runs"), { schema: dataSchema(z.array(emailRunSchema)) })).data,

  run: async (campaignId: string, key: string) =>
    (await api.get(campaignEmail(campaignId, `runs/${id(key)}`), { schema: dataSchema(emailRunDetailSchema) })).data,

  batches: async (campaignId: string) => (await api.get(campaignEmail(campaignId, "batches"), { schema: dataSchema(z.array(emailBatchSchema)) })).data,

  preview: async (campaignId: string, body: { profileId?: string; stepIndex?: number }) =>
    (await api.post(campaignEmail(campaignId, "preview"), { schema: dataSchema(emailPreviewSchema), body })).data,

  summary: async (campaignId: string) => (await api.get(campaignEmail(campaignId, "summary"), { schema: dataSchema(emailSummarySchema) })).data,

  recipients: (campaignId: string, query: RecipientParams) =>
    api.get(campaignEmail(campaignId, "recipients"), { schema: paginatedSchema(recipientRowSchema), query }),

  pause: (campaignId: string) => api.post(campaignEmail(campaignId, "pause"), { schema: z.unknown(), body: {} }),

  resume: (campaignId: string) => api.post(campaignEmail(campaignId, "resume"), { schema: z.unknown(), body: {} }),

  cancel: async (campaignId: string) =>
    (await api.post(campaignEmail(campaignId, "cancel"), { schema: dataSchema(z.object({ cancelled: z.number() })), body: {} })).data,
};
