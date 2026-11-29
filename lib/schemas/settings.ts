import { z } from "zod";
import { campaignTypeSchema } from "./campaign";

const RESERVED_SENDERS = ["sales@profilegorilla.com"];

export const generalSettingsSchema = z.object({
  strongMatchThreshold: z
    .number({ error: "Enter a percentage." })
    .int("Use a whole number.")
    .min(50, "Use 50% or more.")
    .max(100, "Use 100% or less."),
  defaultCampaignType: campaignTypeSchema,
  senderName: z.string().trim().min(2, "Enter a sender name.").max(60),
  senderAddress: z
    .email("Enter a valid email address.")
    .refine((email) => !RESERVED_SENDERS.includes(email.toLowerCase()), {
      message: "Use a dedicated campaign address, not the sales inbox.",
    }),
});

const emailDaySchema = z.object({
  date: z.string(),
  sent: z.number(),
  delivered: z.number(),
  opened: z.number(),
  clicked: z.number(),
  bounced: z.number(),
  blocked: z.number(),
});

/** The sending address and the Brevo plan's usage (read-only, from the API). */
export const emailAccountSchema = z.object({
  mode: z.enum(["test", "live"]),
  fromAddress: z.string().nullable(),
  fromVerified: z.boolean().nullable(),
  connected: z.boolean(),
  error: z.string().nullable(),
  plan: z
    .object({
      type: z.string(),
      creditsLeft: z.number(),
      used: z.number(),
      limit: z.number(),
      daily: z.boolean(),
      periodStart: z.string(),
      periodEnd: z.string().nullable(),
    })
    .nullable(),
  days: z.array(emailDaySchema),
  checkedAt: z.string(),
});
