"use server";

import { saveDripSequence, saveEmailTemplate, saveQuestionSet } from "@/lib/data/content";
import {
  dripSequenceFormSchema,
  emailTemplateFormSchema,
  questionSetFormSchema,
} from "@/lib/schemas/content";
import type {
  ActionResult,
  DripSequence,
  DripSequenceFormValues,
  EmailTemplate,
  EmailTemplateFormValues,
  QuestionSet,
  QuestionSetFormValues,
} from "@/lib/types";
import { fail, invalidateAll, ok, parseInput } from "./helpers";

export async function saveEmailTemplateAction(
  values: EmailTemplateFormValues,
  id?: string,
): Promise<ActionResult<EmailTemplate>> {
  const parsed = parseInput(emailTemplateFormSchema, values);
  if (!parsed.success) return fail(parsed.error);
  const template = await saveEmailTemplate(parsed.data, id);
  invalidateAll();
  return ok(template);
}

export async function saveQuestionSetAction(
  values: QuestionSetFormValues,
  id?: string,
): Promise<ActionResult<QuestionSet>> {
  const parsed = parseInput(questionSetFormSchema, values);
  if (!parsed.success) return fail(parsed.error);
  const set = await saveQuestionSet(parsed.data, id);
  invalidateAll();
  return ok(set);
}

export async function saveDripSequenceAction(
  values: DripSequenceFormValues,
  id?: string,
): Promise<ActionResult<DripSequence>> {
  const parsed = parseInput(dripSequenceFormSchema, values);
  if (!parsed.success) return fail(parsed.error);
  const sequence = await saveDripSequence(parsed.data, id);
  invalidateAll();
  return ok(sequence);
}
