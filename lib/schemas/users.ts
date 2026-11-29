import { z } from "zod";
import { AVATAR_COLOR_KEYS } from "@/config/avatar-colors";
import { ROLES } from "@/config/constants";
import { keysOf } from "@/lib/utils/enum";

export const roleSchema = z.enum(keysOf(ROLES));
export const userStatusSchema = z.enum(["invited", "active", "revoked"]);
export const avatarColorSchema = z.enum(AVATAR_COLOR_KEYS);

const date = z.string().nullable();

/** A team member as the API returns it. Unknown avatar colours fall back to a hash of the name. */
export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: roleSchema,
  status: userStatusSchema,
  avatarColor: z.string().nullable().catch(null),
  lastActiveAt: date,
  lastSignInAt: date,
  invitedAt: date,
  invitedBy: z.string().nullable(),
  inviteExpiresAt: date,
  passwordSetAt: date,
  usesDefaultPassword: z.boolean(),
  revokedAt: date,
  revokedBy: z.string().nullable(),
  createdAt: z.string(),
});

/** Active people for owner pickers. */
export const userOptionSchema = z.object({ id: z.string(), name: z.string(), role: roleSchema, avatarColor: z.string().nullable().catch(null) });

/** One audit log entry about a person. */
export const userEventSchema = z.object({
  id: z.string(),
  at: z.string(),
  action: z.string(),
  actorName: z.string().nullable().optional().transform((value) => value ?? null),
  detail: z.unknown().optional(),
  ip: z.string().nullable().optional().transform((value) => value ?? null),
});

export const signedInSchema = z.object({ user: userSchema, sessionVersion: z.number().int() });

export const inviteDeliverySchema = z.object({
  user: userSchema,
  delivery: z.enum(["sent", "logged", "failed"]),
  inviteUrl: z.string().nullable(),
  error: z.string().nullable(),
});

export const userCountsSchema = z.object({ all: z.number(), active: z.number(), invited: z.number(), revoked: z.number() });

export const authTokenSchema = z.object({
  purpose: z.enum(["invite", "reset"]),
  email: z.string(),
  name: z.string(),
  role: roleSchema,
  expiresAt: z.string(),
});

// Forms

export const inviteUserSchema = z.object({
  name: z.string().trim().min(2, "Enter their name.").max(80, "Use 80 characters or fewer."),
  email: z.email("Enter a valid email address.").trim().toLowerCase(),
  role: roleSchema,
});

export const updateUserRoleSchema = z.object({ userId: z.string().min(1), role: roleSchema });

export const userIdSchema = z.string().min(1).max(64);

export const profileNameSchema = z.object({ name: z.string().trim().min(2, "Enter your name.").max(80, "Use 80 characters or fewer.") });
