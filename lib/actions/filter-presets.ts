"use server";

import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/current-user";
import { deleteFilterPreset, duplicateFilterPreset, saveFilterPreset } from "@/lib/data/filter-presets";
import { saveFilterPresetSchema } from "@/lib/schemas/filter-preset";
import type { ActionResult, FilterPreset } from "@/lib/types";
import { fail, invalidateAll, ok, parseInput } from "./helpers";

const presetIdSchema = z.string().min(1);

export async function saveFilterPresetAction(
  input: z.input<typeof saveFilterPresetSchema>,
): Promise<ActionResult<FilterPreset>> {
  const parsed = parseInput(saveFilterPresetSchema, input);
  if (!parsed.success) return fail(parsed.error);
  const user = await getCurrentUser();
  const preset = await saveFilterPreset(parsed.data.values, { id: parsed.data.id, createdBy: user.id });
  if (!preset) return fail("That preset no longer exists.");
  invalidateAll();
  return ok(preset);
}

export async function duplicateFilterPresetAction(id: string): Promise<ActionResult<FilterPreset>> {
  const parsed = parseInput(presetIdSchema, id);
  if (!parsed.success) return fail(parsed.error);
  const user = await getCurrentUser();
  const copy = await duplicateFilterPreset(parsed.data, user.id);
  if (!copy) return fail("That preset no longer exists.");
  invalidateAll();
  return ok(copy);
}

export async function deleteFilterPresetAction(id: string): Promise<ActionResult<null>> {
  const parsed = parseInput(presetIdSchema, id);
  if (!parsed.success) return fail(parsed.error);
  if (!(await deleteFilterPreset(parsed.data))) return fail("That preset no longer exists.");
  invalidateAll();
  return ok(null);
}
