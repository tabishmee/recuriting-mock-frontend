import { z } from "zod";

export const fieldTypeSchema = z.enum(["text", "enum", "multi", "number", "date", "boolean"]);

/** A profile field available to criteria, as the API describes it (types and value lists come from the synced data). */
export const fieldDefinitionSchema = z.object({
  key: z.string(),
  label: z.string(),
  section: z.string(),
  type: fieldTypeSchema,
  options: z.array(z.string()).optional(),
  filterable: z.boolean(),
  derived: z.boolean().optional(),
});
