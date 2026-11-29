"use server";

import { z } from "zod";
import { authorize } from "@/lib/auth/current-user";
import {
  deleteDripSequence,
  deleteEmailTemplate,
  saveDripSequence,
  saveEmailTemplate,
  previewQuestionSet,
  saveQuestionSet,
} from "@/lib/data/content";
import {
  dripSequenceFormSchema,
  emailTemplateFormSchema,
  questionSchema,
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
import { callApi, fail, invalidateAll, parseInput } from "./helpers";

const contentIdSchema = z.string().trim().min(1).max(60);

/** Refreshes every page after a successful write. */
function settled<T>(result: ActionResult<T>): ActionResult<T> {
  if (result.ok) invalidateAll();
  return result;
}

export async function saveEmailTemplateAction(
  values: EmailTemplateFormValues,
  id?: string,
): Promise<ActionResult<EmailTemplate>> {
  const parsed = parseInput(emailTemplateFormSchema, values);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("content.manage");
  if (!auth.ok) return auth;
  return settled(await callApi(() => saveEmailTemplate(parsed.data, id)));
}

/** Refused while a drip sequence uses the template: `usedBy` names them. */
export async function deleteEmailTemplateAction(id: string): Promise<ActionResult<{ deleted: boolean; usedBy: string[] }>> {
  const parsed = parseInput(contentIdSchema, id);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("content.manage");
  if (!auth.ok) return auth;
  return settled(await callApi(() => deleteEmailTemplate(parsed.data)));
}

export async function saveQuestionSetAction(
  values: QuestionSetFormValues,
  id?: string,
): Promise<ActionResult<QuestionSet>> {
  const parsed = parseInput(questionSetFormSchema, values);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("content.manage");
  if (!auth.ok) return auth;
  return settled(await callApi(() => saveQuestionSet(parsed.data, id)));
}

/** The page recipients see for these questions (saved or not); nothing is stored. */
export async function previewQuestionSetAction(values: Pick<QuestionSetFormValues, "questions">): Promise<ActionResult<{ html: string; questions: number }>> {
  const parsed = parseInput(z.object({ questions: z.array(z.unknown()).max(30) }), values);
  if (!parsed.success) return fail(parsed.error);
  // Previewing changes nothing, so any signed-in person may.
  const auth = await authorize();
  if (!auth.ok) return auth;
  // Same rule as the API: questions the form schema rejects (still being written) are left out of the preview.
  const questions = parsed.data.questions.flatMap((question) => {
    const valid = questionSchema.safeParse(question);
    return valid.success ? [valid.data] : [];
  });
  return callApi(() => previewQuestionSet({ questions }));
}

export async function saveDripSequenceAction(
  values: DripSequenceFormValues,
  id?: string,
): Promise<ActionResult<DripSequence>> {
  const parsed = parseInput(dripSequenceFormSchema, values);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("content.manage");
  if (!auth.ok) return auth;
  return settled(await callApi(() => saveDripSequence(parsed.data, id)));
}

export async function deleteDripSequenceAction(id: string): Promise<ActionResult<boolean>> {
  const parsed = parseInput(contentIdSchema, id);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("content.manage");
  if (!auth.ok) return auth;
  return settled(await callApi(() => deleteDripSequence(parsed.data)));
}
