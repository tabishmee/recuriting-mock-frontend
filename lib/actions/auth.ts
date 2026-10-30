"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { ACCOUNT_PATH, HOME_PATH, SIGN_IN_LOCKOUT_MINUTES } from "@/config/auth";
import { getCurrentUser, requireAdmin } from "@/lib/auth/current-user";
import { clearFailedSignIns, isLockedOut, recordFailedSignIn } from "@/lib/auth/rate-limit";
import { endSession, startSession } from "@/lib/auth/session";
import { authenticate, changePassword, findUserById, issueTemporaryPassword } from "@/lib/data/auth";
import { changePasswordSchema, loginActionSchema } from "@/lib/schemas/auth";
import type { ActionResult } from "@/lib/types";
import { fail, invalidateAll, ok, parseInput } from "./helpers";

const INVALID_CREDENTIALS = "That email and password don't match. Check them and try again.";

/** Only same-site paths are allowed as a post-sign-in destination (no open redirects). */
function safeNextPath(next: string | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\") || next.startsWith("/login")) {
    return HOME_PATH;
  }
  return next;
}

export async function loginAction(input: z.input<typeof loginActionSchema>): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = parseInput(loginActionSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const { email, password, next } = parsed.data;

  if (isLockedOut(email)) {
    return fail(`Too many failed attempts. Try again in ${SIGN_IN_LOCKOUT_MINUTES} minutes or ask an administrator.`);
  }
  const result = await authenticate(email, password);
  if (!result) {
    recordFailedSignIn(email);
    return fail(INVALID_CREDENTIALS);
  }

  clearFailedSignIns(email);
  await startSession(result.user, result.credential.mustChange);
  return ok({ redirectTo: result.credential.mustChange ? `${ACCOUNT_PATH}?required=1` : safeNextPath(next) });
}

export async function logoutAction(): Promise<void> {
  await endSession();
  redirect("/login");
}

export async function changePasswordAction(input: z.input<typeof changePasswordSchema>): Promise<ActionResult> {
  const parsed = parseInput(changePasswordSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const user = await getCurrentUser();
  const error = await changePassword(user.id, parsed.data.currentPassword, parsed.data.newPassword);
  if (error) return fail(error);
  // Re-issue the session so the "must change password" gate opens immediately.
  await startSession(user, false);
  invalidateAll();
  return ok(undefined);
}

const resetSchema = z.object({ userId: z.string().min(1) });

/** Admin only: sets a new temporary password for someone and returns it once to share. */
export async function resetUserPasswordAction(
  input: z.input<typeof resetSchema>,
): Promise<ActionResult<{ temporaryPassword: string; email: string }>> {
  const parsed = parseInput(resetSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const admin = await requireAdmin();
  if (!admin) return fail("Only administrators can reset passwords.");
  if (admin.id === parsed.data.userId) return fail("Change your own password from the Account page.");
  const user = await findUserById(parsed.data.userId);
  if (!user) return fail("That user no longer exists.");
  const temporaryPassword = await issueTemporaryPassword(user.id);
  // No refresh here: the dialog refreshes the team list when it closes, so the
  // page doesn't re-render underneath it mid-animation.
  return ok({ temporaryPassword, email: user.email });
}
