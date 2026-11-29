import { contentApi } from "@/lib/api/email";
import type {
  DripSequence,
  DripSequenceFormValues,
  EmailTemplate,
  EmailTemplateFormValues,
  QuestionSet,
  QuestionSetFormValues,
} from "@/lib/types";
import { live, orNull } from "./live";

// Email templates (API)
export async function listEmailTemplates(): Promise<EmailTemplate[]> {
  return live(() => contentApi.templates());
}

export async function getEmailTemplate(id: string): Promise<EmailTemplate | null> {
  return orNull(() => contentApi.template(id));
}

export async function saveEmailTemplate(values: EmailTemplateFormValues, id?: string): Promise<EmailTemplate> {
  return id ? contentApi.updateTemplate(id, values) : contentApi.createTemplate(values);
}

/** Refused (deleted: false) while a drip sequence still uses it; `usedBy` names those sequences. */
export async function deleteEmailTemplate(id: string): Promise<{ deleted: boolean; usedBy: string[] }> {
  return contentApi.removeTemplate(id);
}

// Question sets (API): shown to recipients after an email's response button
export async function listQuestionSets(): Promise<QuestionSet[]> {
  return live(() => contentApi.questionSets());
}

export async function getQuestionSet(id: string): Promise<QuestionSet | null> {
  return orNull(() => contentApi.questionSet(id));
}

export async function saveQuestionSet(values: QuestionSetFormValues, id?: string): Promise<QuestionSet> {
  return id ? contentApi.updateQuestionSet(id, values) : contentApi.createQuestionSet(values);
}

export async function previewQuestionSet(values: Pick<QuestionSetFormValues, "questions">) {
  return contentApi.previewQuestionSet(values);
}

// Drip sequences (API)
export async function listDripSequences(): Promise<DripSequence[]> {
  return live(() => contentApi.sequences());
}

export async function getDripSequence(id: string): Promise<DripSequence | null> {
  // An empty id is a "one email" campaign.
  if (!id) return null;
  return orNull(() => contentApi.sequence(id));
}

export async function saveDripSequence(values: DripSequenceFormValues, id?: string): Promise<DripSequence> {
  return id ? contentApi.updateSequence(id, values) : contentApi.createSequence(values);
}

export async function deleteDripSequence(id: string): Promise<boolean> {
  return (await contentApi.removeSequence(id)).deleted;
}

/** Lightweight option lists for the campaign wizard's Content step. */
export async function getContentOptions() {
  const [templates, questionSets, sequences] = await Promise.all([listEmailTemplates(), listQuestionSets(), listDripSequences()]);
  return {
    templates: templates.map(({ id, name, subject, bodyHtml, includeResponseButtons, campaignType, interestedQuestionSetId }) => ({
      id,
      name,
      subject,
      bodyHtml,
      includeResponseButtons,
      campaignType,
      interestedQuestionSetId,
    })),
    questionSets: questionSets.map(({ id, name, questions }) => ({ id, name, questions })),
    dripSequences: sequences.map(({ id, name, steps }) => ({
      id,
      name,
      steps: steps.map(({ label, delayDays, templateId }) => ({ label, delayDays, templateId })),
    })),
  };
}

export type ContentOptions = Awaited<ReturnType<typeof getContentOptions>>;
