"use server";

import { z } from "zod";
import { authorize } from "@/lib/auth/current-user";
import { deleteFilterPreset, duplicateFilterPreset, saveFilterPreset } from "@/lib/data/filter-presets";
import { saveFilterPresetSchema } from "@/lib/schemas/filter-preset";
import type { ActionResult, FilterPreset } from "@/lib/types";
import { asActor, callApi, fail, invalidateAll, ok, parseInput } from "./helpers";

const presetIdSchema = z.string().min(1);
const GONE = "That preset no longer exists.";

/** A missing preset (null) becomes a message; a successful write refreshes the pages. */
function settled(result: ActionResult<FilterPreset | null>): ActionResult<FilterPreset> {
  if (!result.ok) return result;
  if (!result.data) return fail(GONE);
  invalidateAll();
  return ok(result.data);
}

export async function saveFilterPresetAction(
  input: z.input<typeof saveFilterPresetSchema>,
): Promise<ActionResult<FilterPreset>> {
  const parsed = parseInput(saveFilterPresetSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("presets.manage");
  if (!auth.ok) return auth;
  return settled(await callApi(() => saveFilterPreset(parsed.data.values, { id: parsed.data.id, actor: asActor(auth.user) })));
}

export async function duplicateFilterPresetAction(id: string): Promise<ActionResult<FilterPreset>> {
  const parsed = parseInput(presetIdSchema, id);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("presets.manage");
  if (!auth.ok) return auth;
  return settled(await callApi(() => duplicateFilterPreset(parsed.data, asActor(auth.user))));
}

export async function deleteFilterPresetAction(id: string): Promise<ActionResult<null>> {
  const parsed = parseInput(presetIdSchema, id);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("presets.manage");
  if (!auth.ok) return auth;
  const result = await callApi(() => deleteFilterPreset(parsed.data));
  if (!result.ok) return result;
  if (!result.data) return fail(GONE);
  invalidateAll();
  return ok(null);
}
