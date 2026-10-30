"use server";

import { z } from "zod";
import { triggerSync } from "@/lib/data/runs";
import {
  getCurrentUser,
  inviteUser,
  setFieldFilterable,
  updateGeneralSettings,
  updateUserRole,
} from "@/lib/data/settings";
import { generalSettingsSchema, inviteUserSchema, updateUserRoleSchema } from "@/lib/schemas/settings";
import type { ActionResult, GeneralSettings, InviteUserValues, Run, User } from "@/lib/types";
import { fail, invalidateAll, ok, parseInput } from "./helpers";

export async function runSyncAction(): Promise<ActionResult<Run>> {
  const user = await getCurrentUser();
  const run = await triggerSync(user.name);
  invalidateAll();
  return ok(run);
}

export async function updateGeneralSettingsAction(values: GeneralSettings): Promise<ActionResult<GeneralSettings>> {
  const parsed = parseInput(generalSettingsSchema, values);
  if (!parsed.success) return fail(parsed.error);
  const settings = await updateGeneralSettings(parsed.data);
  invalidateAll();
  return ok(settings);
}

export async function inviteUserAction(values: InviteUserValues): Promise<ActionResult<User>> {
  const parsed = parseInput(inviteUserSchema, values);
  if (!parsed.success) return fail(parsed.error);
  const result = await inviteUser(parsed.data);
  if (typeof result === "string") return fail(result);
  invalidateAll();
  return ok(result);
}

export async function updateUserRoleAction(input: z.input<typeof updateUserRoleSchema>): Promise<ActionResult> {
  const parsed = parseInput(updateUserRoleSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const error = await updateUserRole(parsed.data.userId, parsed.data.role);
  if (error) return fail(error);
  invalidateAll();
  return ok(undefined);
}

const fieldToggleSchema = z.object({ key: z.string().min(1), filterable: z.boolean() });

export async function setFieldFilterableAction(input: z.input<typeof fieldToggleSchema>): Promise<ActionResult> {
  const parsed = parseInput(fieldToggleSchema, input);
  if (!parsed.success) return fail(parsed.error);
  await setFieldFilterable(parsed.data.key, parsed.data.filterable);
  invalidateAll();
  return ok(undefined);
}
