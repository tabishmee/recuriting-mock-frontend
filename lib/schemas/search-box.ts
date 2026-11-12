import { z } from "zod";

/** Text fields a search box can cover, keyed like the API's field library. */
export const SEARCHABLE_FIELDS = {
  servicesPerformedServicesPerformed: "Services Performed",
  profileName: "Profile Name",
  legalCompanyNameCompanyInformation: "Legal Company Name",
  dBACompanyInformation: "DBA",
  profileGroup: "Profile Group",
  activeClientsOnBoardingInformation: "Active Clients",
  initialClientOnBoardingInformation: "Initial Client",
  additionalProgramsSelected: "Additional Programs",
  certificationTypesSubmitted: "Certifications",
  licenseTypesSubmitted: "Licenses",
  softwarePlatformsUsed: "Software Platforms",
} as const;

export type SearchableField = keyof typeof SEARCHABLE_FIELDS;
const searchableFieldKeys = Object.keys(SEARCHABLE_FIELDS) as [SearchableField, ...SearchableField[]];

export const searchableFieldSchema = z.enum(searchableFieldKeys);

export const searchBoxFormSchema = z.object({
  name: z.string().trim().min(2, "Use at least 2 characters.").max(60),
  description: z.string().trim().max(200),
  terms: z
    .array(z.string().trim().min(1))
    .min(1, "Add at least one search term.")
    .max(20, "Use 20 terms or fewer."),
  fields: z.array(searchableFieldSchema).min(1, "Pick at least one field to search."),
});

/**
 * A Gorilla Search-style packaged search: one or more terms matched across
 * several profile fields at once.
 */
export const searchBoxSchema = searchBoxFormSchema.extend({
  id: z.string(),
  updatedAt: z.string(),
});
