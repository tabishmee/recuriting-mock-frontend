import { z } from "zod";

export const fieldTypeSchema = z.enum(["text", "enum", "multi", "number", "date", "boolean"]);

export const fieldSectionSchema = z.enum([
  "Company",
  "Location",
  "Contact",
  "Services",
  "Platforms & IDs",
  "Compliance",
  "Insurance",
]);

/**
 * A profile field available to filters and criteria. `key` is the path into
 * the profile record (e.g. `clientCompliance.CORE`).
 */
export const fieldDefinitionSchema = z.object({
  key: z.string(),
  label: z.string(),
  section: fieldSectionSchema,
  type: fieldTypeSchema,
  options: z.array(z.string()).optional(),
  filterable: z.boolean(),
  derived: z.boolean().optional(),
});
