import { createMockId } from "@/lib/mock/store";
import type {
  DripSequence,
  DripSequenceFormValues,
  EmailTemplate,
  EmailTemplateFormValues,
  QuestionSet,
  QuestionSetFormValues,
} from "@/lib/types";
import { realNow } from "@/lib/utils/clock";
import { readDb, writeDb } from "./db";

type Stored = { id: string; updatedAt: string };

/** Shared upsert for every content collection. */
function upsert<T extends Stored>(list: T[], record: T): T[] {
  return list.some((candidate) => candidate.id === record.id)
    ? list.map((candidate) => (candidate.id === record.id ? record : candidate))
    : [...list, record];
}

function stamp<T extends object>(values: T, prefix: string, id?: string): T & Stored {
  return { ...values, id: id ?? createMockId(prefix), updatedAt: realNow().toISOString() };
}

// Email templates
export async function listEmailTemplates(): Promise<EmailTemplate[]> {
  return readDb((db) => db.emailTemplates);
}

export async function getEmailTemplate(id: string): Promise<EmailTemplate | null> {
  return readDb((db) => db.emailTemplates.find((template) => template.id === id) ?? null);
}

export async function saveEmailTemplate(values: EmailTemplateFormValues, id?: string): Promise<EmailTemplate> {
  return writeDb((db) => {
    const record = stamp(values, "tpl", id);
    db.emailTemplates = upsert(db.emailTemplates, record);
    return record;
  });
}

// Question sets
export async function listQuestionSets(): Promise<QuestionSet[]> {
  return readDb((db) => db.questionSets);
}

export async function getQuestionSet(id: string): Promise<QuestionSet | null> {
  return readDb((db) => db.questionSets.find((set) => set.id === id) ?? null);
}

export async function saveQuestionSet(values: QuestionSetFormValues, id?: string): Promise<QuestionSet> {
  return writeDb((db) => {
    const record = stamp(values, "qs", id);
    db.questionSets = upsert(db.questionSets, record);
    return record;
  });
}

// Drip sequences
export async function listDripSequences(): Promise<DripSequence[]> {
  return readDb((db) => db.dripSequences);
}

export async function getDripSequence(id: string): Promise<DripSequence | null> {
  return readDb((db) => db.dripSequences.find((sequence) => sequence.id === id) ?? null);
}

export async function saveDripSequence(values: DripSequenceFormValues, id?: string): Promise<DripSequence> {
  return writeDb((db) => {
    const record = stamp(values, "drip", id);
    db.dripSequences = upsert(db.dripSequences, record);
    return record;
  });
}

/** Lightweight option lists for the campaign wizard's Content step. */
export async function getContentOptions() {
  return readDb((db) => ({
    templates: db.emailTemplates.map(({ id, name, subject, campaignType }) => ({ id, name, subject, campaignType })),
    questionSets: db.questionSets.map(({ id, name, questions }) => ({ id, name, questionCount: questions.length })),
    dripSequences: db.dripSequences.map(({ id, name, steps }) => ({
      id,
      name,
      steps: steps.map(({ label, delayDays }) => ({ label, delayDays })),
    })),
  }));
}

export type ContentOptions = Awaited<ReturnType<typeof getContentOptions>>;
