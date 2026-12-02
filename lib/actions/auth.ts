"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { HOME_PATH } from "@/config/auth";
import { ApiError } from "@/lib/api/client";
import { authApi } from "@/lib/api/users";
import { clientIpFrom } from "@/lib/auth/client-ip";
import { actorOf, authorize } from "@/lib/auth/current-user";
import { safeNextPath } from "@/lib/auth/next-path";
import { endSession, startSession } from "@/lib/auth/session";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginActionSchema,
  SAME_PASSWORD_MESSAGE,
  tokenPasswordSchema,
  WRONG_PASSWORD_MESSAGE,
} from "@/lib/schemas/auth";
import { avatarColorSchema, profileNameSchema } from "@/lib/schemas/users";
import type { ActionResult, User, UserEvent } from "@/lib/types";
import { listMyActivityPage } from "@/lib/data/users";
import { apiFailure, callApi, fail, invalidateAll, ok, parseInput } from "./helpers";

const INVALID_CREDENTIALS = "That email and password don't match. Check them and try again.";
const UNAVAILABLE = "Sign-in isn't available right now. Try again in a moment.";

// The person's own account stays usable while they still have the default password.
const OWN_ACCOUNT = { allowDefaultPassword: true } as const;

const clientIp = async () => clientIpFrom(await headers());

/** Locked, revoked and rate-limited come with the backend's own message; a bad pair always gets the generic one. */
function signInError(error: unknown): string {
  if (!(error instanceof ApiError)) throw error;
  if (error.code === "invalid_credentials") return INVALID_CREDENTIALS;
  // A setup problem (e.g. the migration isn't applied) says what to fix, but only in development.
  if (error.code === "not_configured" && process.env.NODE_ENV !== "production") return error.message;
  if (error.status >= 500 || error.code === "unauthorized" || error.code === "not_configured") return UNAVAILABLE;
  if (error.status >= 400) return error.message;
  throw error;
}

export async function loginAction(input: z.input<typeof loginActionSchema>): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = parseInput(loginActionSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const { email, password, next } = parsed.data;
  if (process.env.DEMO_MODE !== "false") {
    await startSession("usr-ava", 1);
    return ok({ redirectTo: safeNextPath(next) });
  }
  try {
    const { user, sessionVersion } = await authApi.signIn({ email, password, ip: await clientIp() });
    await startSession(user.id, sessionVersion);
  } catch (error) {
    return fail(signInError(error));
  }
  return ok({ redirectTo: safeNextPath(next) });
}

export async function logoutAction(): Promise<void> {
  await endSession();
  redirect("/login?reason=signed-out");
}

/** Always answers the same way, so it never reveals who is on the team. */
export async function forgotPasswordAction(input: z.input<typeof forgotPasswordSchema>): Promise<ActionResult<{ email: string }>> {
  const parsed = parseInput(forgotPasswordSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const ip = await clientIp();
  const result = await callApi(() => authApi.forgotPassword({ email: parsed.data.email, ip }));
  return result.ok ? ok({ email: parsed.data.email }) : result;
}

export async function resetPasswordAction(input: z.input<typeof tokenPasswordSchema>): Promise<ActionResult<null>> {
  const parsed = parseInput(tokenPasswordSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const result = await callApi(() => authApi.resetPassword(parsed.data));
  return result.ok ? ok(null) : result;
}

/** Sets the invited person's password and signs them in. */
export async function acceptInviteAction(input: z.input<typeof tokenPasswordSchema>): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = parseInput(tokenPasswordSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const result = await callApi(() => authApi.acceptInvite(parsed.data));
  if (!result.ok) return result;
  await startSession(result.data.user.id, result.data.sessionVersion);
  return ok({ redirectTo: HOME_PATH });
}

export async function changePasswordAction(input: z.input<typeof changePasswordSchema>): Promise<ActionResult> {
  const parsed = parseInput(changePasswordSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize(undefined, OWN_ACCOUNT);
  if (!auth.ok) return auth;
  const { currentPassword, newPassword } = parsed.data;
  try {
    const { sessionVersion } = await authApi.changePassword(actorOf(auth.user), { currentPassword, newPassword });
    // Every other session ends with the new version; this one carries on with a fresh cookie.
    await startSession(auth.user.id, sessionVersion);
  } catch (error) {
    if (error instanceof ApiError && error.code === "wrong_password") return fail(WRONG_PASSWORD_MESSAGE);
    if (error instanceof ApiError && error.code === "same_password") return fail(SAME_PASSWORD_MESSAGE);
    return apiFailure(error);
  }
  invalidateAll();
  return ok(undefined);
}

const profileSchema = z
  .object({ name: profileNameSchema.shape.name.optional(), avatarColor: avatarColorSchema.optional() })
  .refine((values) => values.name !== undefined || values.avatarColor !== undefined, "Nothing to update.");

/** The signed-in person's own name and avatar colour. */
export async function updateProfileAction(input: z.input<typeof profileSchema>): Promise<ActionResult<User>> {
  const parsed = parseInput(profileSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize(undefined, OWN_ACCOUNT);
  if (!auth.ok) return auth;
  const result = await callApi(() => authApi.updateProfile(actorOf(auth.user), parsed.data));
  if (result.ok) invalidateAll();
  return result;
}

/** Ends every other session (other browsers, devices) and keeps this one signed in. */
export async function signOutOtherDevicesAction(): Promise<ActionResult> {
  const auth = await authorize(undefined, OWN_ACCOUNT);
  if (!auth.ok) return auth;
  const result = await callApi(() => authApi.signOutEverywhere(actorOf(auth.user)));
  if (!result.ok) return result;
  await startSession(auth.user.id, result.data.sessionVersion);
  invalidateAll();
  return ok(undefined);
}

const activityPageSchema = z.object({
  kind: z.enum(["all", "sign_ins"]),
  before: z.string().trim().min(1).max(120).optional(),
});

/** A page of the signed-in person's own history for the "view all" dialog (sign-ins only, or everything). */
export async function loadMyActivityAction(
  input: z.input<typeof activityPageSchema>,
): Promise<ActionResult<{ events: UserEvent[]; nextBefore: string | null }>> {
  const parsed = parseInput(activityPageSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize();
  if (!auth.ok) return auth;
  return callApi(() => listMyActivityPage({ ...parsed.data, limit: 25 }));
}
