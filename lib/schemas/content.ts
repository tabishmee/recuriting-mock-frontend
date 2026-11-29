import { z } from "zod";
import { campaignTypeSchema } from "./campaign";

export const emailTemplateFormSchema = z.object({
  name: z.string().trim().min(3, "Use at least 3 characters.").max(80),
  campaignType: campaignTypeSchema,
  subject: z.string().trim().min(3, "Write a subject line.").max(140, "Keep the subject under 140 characters."),
  bodyHtml: z
    .string()
    .refine((html) => html.replace(/<[^>]*>/g, "").trim().length > 0, "Write the email body."),
  includeResponseButtons: z.boolean(),
  /** Questions shown after "I'm interested"; null = the click just records the answer. */
  interestedQuestionSetId: z.string().nullable(),
});

export const emailTemplateSchema = emailTemplateFormSchema.extend({
  id: z.string(),
  updatedAt: z.string(),
});

export const ANSWER_TYPES = {
  single_choice: "Single choice",
  multi_choice: "Multiple choice",
  yes_no: "Yes / No",
  short_text: "Short text",
  number: "Number",
  date: "Date",
} as const;

export const answerTypeSchema = z.enum(
  Object.keys(ANSWER_TYPES) as [keyof typeof ANSWER_TYPES, ...(keyof typeof ANSWER_TYPES)[]],
);

export const questionSchema = z
  .object({
    id: z.string(),
    prompt: z.string().trim().min(3, "Write the question."),
    answerType: answerTypeSchema,
    options: z.array(z.string().trim().min(1)),
    required: z.boolean(),
    condition: z.object({ questionId: z.string(), equals: z.string() }).nullable(),
  })
  .refine(
    (question) =>
      !["single_choice", "multi_choice"].includes(question.answerType) || question.options.length >= 2,
    { path: ["options"], message: "Choice questions need at least 2 options." },
  )
  .refine((question) => !question.condition || (question.condition.questionId && question.condition.equals), {
    path: ["condition"],
    message: "Pick the question and the answer that shows this one.",
  });

export const questionSetFormSchema = z
  .object({
    name: z.string().trim().min(3, "Use at least 3 characters.").max(80),
    description: z.string().trim().max(200),
    questions: z.array(questionSchema).min(1, "Add at least one question."),
  })
  .superRefine((set, ctx) => {
    // Reordering can leave a condition pointing below its question; the email form is answered top to bottom.
    set.questions.forEach((question, index) => {
      const source = question.condition?.questionId;
      if (source && !set.questions.slice(0, index).some((earlier) => earlier.id === source)) {
        ctx.addIssue({ code: "custom", path: ["questions", index, "condition"], message: "Pick a question above this one." });
      }
    });
  });

export const questionSetSchema = questionSetFormSchema.extend({
  id: z.string(),
  updatedAt: z.string(),
});

export const dripStepSchema = z.object({
  id: z.string(),
  label: z.string().trim().min(2, "Name this step."),
  delayDays: z
    .number({ error: "Enter days." })
    .int("Use whole days.")
    .min(0, "Use 0 or more days.")
    .max(60, "Keep each wait under 60 days."),
  templateId: z.string().min(1, "Choose a template."),
});

export const dripSequenceFormSchema = z.object({
  name: z.string().trim().min(3, "Use at least 3 characters.").max(80),
  steps: z.array(dripStepSchema).min(1, "Add at least one step.").max(8, "Use 8 steps or fewer."),
});

export const dripSequenceSchema = dripSequenceFormSchema.extend({
  id: z.string(),
  updatedAt: z.string(),
});
