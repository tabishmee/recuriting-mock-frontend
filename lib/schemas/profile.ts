import { z } from "zod";
import { DATA_ISSUES, SERVICES } from "@/config/constants";
import { keysOf } from "@/lib/utils/enum";

export const dataIssueSchema = z.enum(keysOf(DATA_ISSUES));

export const profileServiceSchema = z.enum(SERVICES);
export const dataIssueFilterSchema = z.union([dataIssueSchema, z.literal("any"), z.literal("none")]);

/** Filters for the synced-profile browser (values come from the API's filter options). */
export const profileFiltersSchema = z.object({
  search: z.string().optional(),
  /** JSON-encoded advanced filters, passed through to the API as-is. */
  filters: z.string().optional(),
  status: z.array(z.string()),
  state: z.array(z.string()),
  initialClient: z.array(z.string()),
  country: z.array(z.string()),
  employees: z.array(z.string()),
  services: z.array(profileServiceSchema),
  dataIssues: z.array(dataIssueFilterSchema),
});
