import { z } from "zod";
import { criteriaSchema } from "./criteria";

/** Saved, reusable criteria. Campaigns copy a preset's criteria, so editing a preset never changes a campaign. */
export const filterPresetSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(3, "Give the preset a name of at least 3 characters.").max(80, "Keep it under 80 characters."),
  description: z.string().trim().max(240, "Keep it under 240 characters."),
  criteria: criteriaSchema,
  createdBy: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const filterPresetFormSchema = filterPresetSchema.pick({ name: true, description: true, criteria: true });

export const saveFilterPresetSchema = z.object({ id: z.string().optional(), values: filterPresetFormSchema });
