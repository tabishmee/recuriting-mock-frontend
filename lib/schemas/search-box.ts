import { z } from "zod";

/** Field types a search box can cover: every text-like profile field. The API enforces the same list. */
export const SEARCHABLE_FIELD_TYPES: readonly string[] = ["text", "enum", "multi"];

const MAX_FIELDS = 100;

export const searchBoxFormSchema = z.object({
  name: z.string().trim().min(2, "Use at least 2 characters.").max(60),
  description: z.string().trim().max(200),
  terms: z
    .array(z.string().trim().min(1))
    .min(1, "Add at least one search term.")
    .max(20, "Use 20 terms or fewer."),
  fields: z
    .array(z.string().min(1))
    .min(1, "Pick at least one field to search.")
    .max(MAX_FIELDS, `Use ${MAX_FIELDS} fields or fewer.`),
});

/**
 * A Gorilla Search-style packaged search: one or more terms matched across
 * several profile fields at once.
 */
export const searchBoxSchema = searchBoxFormSchema.extend({
  id: z.string(),
  updatedAt: z.string(),
});
