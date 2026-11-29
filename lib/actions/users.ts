"use server";

import { z } from "zod";
import { usersApi } from "@/lib/api/users";
import { actorOf, authorize } from "@/lib/auth/current-user";
import { listUserActivity } from "@/lib/data/users";
import { inviteUserSchema, updateUserRoleSchema, userIdSchema } from "@/lib/schemas/users";
import type { ActionResult, InviteUserValues, User, UserEvent } from "@/lib/types";
import { callApi, fail, invalidateAll, ok, parseInput } from "./helpers";

/** How an invite went out. `inviteUrl` is only set where emails are logged instead of sent (development). */
export type InviteOutcome = { user: Pick<User, "id" | "name" | "email">; delivery: "sent" | "logged" | "failed"; inviteUrl: string | null; error: string | null };

const outcome = ({ user, delivery, inviteUrl, error }: { user: User; delivery: InviteOutcome["delivery"]; inviteUrl: string | null; error: string | null }): InviteOutcome => ({
  user: { id: user.id, name: user.name, email: user.email },
  delivery,
  inviteUrl,
  error,
});

/** Admin only. Creates the account and emails a link to set a password; no password is ever shown. */
export async function inviteUserAction(values: InviteUserValues): Promise<ActionResult<InviteOutcome>> {
  const parsed = parseInput(inviteUserSchema, values);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("users.manage");
  if (!auth.ok) return auth;
  const result = await callApi(() => usersApi.invite(actorOf(auth.user), parsed.data));
  // The dialog refreshes the team list when it closes, so the page doesn't re-render underneath it.
  return result.ok ? ok(outcome(result.data)) : result;
}

export async function resendInviteAction(userId: string): Promise<ActionResult<InviteOutcome>> {
  const parsed = parseInput(userIdSchema, userId);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("users.manage");
  if (!auth.ok) return auth;
  const result = await callApi(() => usersApi.resendInvite(actorOf(auth.user), parsed.data));
  if (!result.ok) return result;
  invalidateAll();
  return ok(outcome(result.data));
}

export async function updateUserRoleAction(input: z.input<typeof updateUserRoleSchema>): Promise<ActionResult> {
  const parsed = parseInput(updateUserRoleSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("users.manage");
  if (!auth.ok) return auth;
  if (parsed.data.userId === auth.user.id) return fail("You can't change your own role. Ask another admin.");
  const result = await callApi(() => usersApi.update(actorOf(auth.user), parsed.data.userId, { role: parsed.data.role }));
  if (!result.ok) return result;
  invalidateAll();
  return ok(undefined);
}

/** Removes someone's access: their sessions end at once and pending links stop working. */
export async function revokeUserAction(userId: string): Promise<ActionResult> {
  const parsed = parseInput(userIdSchema, userId);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("users.manage");
  if (!auth.ok) return auth;
  if (parsed.data === auth.user.id) return fail("You can't remove your own access.");
  const result = await callApi(() => usersApi.revoke(actorOf(auth.user), parsed.data));
  if (!result.ok) return result;
  invalidateAll();
  return ok(undefined);
}

/** Gives access back: active again if they had a password, otherwise invited (resend the invitation). */
export async function restoreUserAction(userId: string): Promise<ActionResult<User["status"]>> {
  const parsed = parseInput(userIdSchema, userId);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("users.manage");
  if (!auth.ok) return auth;
  const result = await callApi(() => usersApi.restore(actorOf(auth.user), parsed.data));
  if (!result.ok) return result;
  invalidateAll();
  return ok(result.data.status);
}

/** Deletes an invitation nobody accepted yet. */
export async function cancelInviteAction(userId: string): Promise<ActionResult> {
  const parsed = parseInput(userIdSchema, userId);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("users.manage");
  if (!auth.ok) return auth;
  const result = await callApi(() => usersApi.cancelInvite(actorOf(auth.user), parsed.data));
  if (!result.ok) return result;
  invalidateAll();
  return ok(undefined);
}

/** Someone's audit log, for the activity sheet. */
export async function loadUserActivityAction(userId: string): Promise<ActionResult<UserEvent[]>> {
  const parsed = parseInput(userIdSchema, userId);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("users.manage");
  if (!auth.ok) return auth;
  return callApi(() => listUserActivity(parsed.data));
}
