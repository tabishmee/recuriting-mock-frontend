"use server";

import { z } from "zod";
import { authorize } from "@/lib/auth/current-user";
import { setFieldFilterable, updateGeneralSettings } from "@/lib/data/settings";
import { generalSettingsSchema } from "@/lib/schemas/settings";
import type { ActionResult, GeneralSettings } from "@/lib/types";
import { callApi, fail, invalidateAll, ok, parseInput } from "./helpers";

export async function updateGeneralSettingsAction(values: GeneralSettings): Promise<ActionResult<GeneralSettings>> {
  const parsed = parseInput(generalSettingsSchema, values);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("settings.manage");
  if (!auth.ok) return auth;
  const result = await callApi(() => updateGeneralSettings(parsed.data, auth.user.name));
  if (result.ok) invalidateAll();
  return result;
}

const fieldToggleSchema = z.object({ key: z.string().min(1), filterable: z.boolean() });

export async function setFieldFilterableAction(input: z.input<typeof fieldToggleSchema>): Promise<ActionResult> {
  const parsed = parseInput(fieldToggleSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("settings.manage");
  if (!auth.ok) return auth;
  const result = await callApi(() => setFieldFilterable(parsed.data.key, parsed.data.filterable));
  if (!result.ok) return result;
  invalidateAll();
  return ok(undefined);
}
