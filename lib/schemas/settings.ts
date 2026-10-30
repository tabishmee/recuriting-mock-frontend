import { z } from "zod";
import { ROLES } from "@/config/constants";
import { keysOf } from "@/lib/utils/enum";
import { campaignTypeSchema } from "./campaign";

export const roleSchema = z.enum(keysOf(ROLES));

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

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  role: roleSchema,
  status: z.enum(["active", "invited"]),
  lastActiveAt: z.string().nullable(),
});

export const inviteUserSchema = z.object({
  name: z.string().trim().min(2, "Enter their name."),
  email: z.email("Enter a valid email address."),
  role: roleSchema,
});

export const updateUserRoleSchema = z.object({ userId: z.string(), role: roleSchema });
