import { z } from "zod";
import {
  BACKGROUND_CHECK_LEVELS,
  CLIENTS,
  COMPLIANCE_STATUSES,
  COUNTRIES,
  DATA_ISSUES,
  INSURANCE_STATUSES,
  PROFILE_GROUPS,
  PROFILE_STATUSES,
} from "@/config/constants";
import { keysOf } from "@/lib/utils/enum";

export const clientSchema = z.enum(CLIENTS);
export const profileStatusSchema = z.enum(PROFILE_STATUSES);
export const complianceStatusSchema = z.enum(COMPLIANCE_STATUSES);
export const dataIssueSchema = z.enum(keysOf(DATA_ISSUES));

const nullableText = z.string().nullable();
const nullableNumber = z.number().nullable();

/** One synced contractor profile. Keys mirror the Zoho Analytics columns. */
export const profileSchema = z.object({
  id: z.string(),
  profileName: z.string(),
  profileStatus: profileStatusSchema,
  dba: nullableText,
  legalCompanyName: z.string(),
  address: nullableText,
  city: nullableText,
  state: nullableText,
  zip: nullableText,
  stateByZip: nullableText,
  countyByZip: nullableText,
  country: z.enum(COUNTRIES),
  initialClient: clientSchema.nullable(),
  activeClients: z.array(clientSchema),
  backgroundCheckLevel: z.enum(BACKGROUND_CHECK_LEVELS).nullable(),
  numberOfEmployees: nullableNumber,
  yearFounded: nullableNumber,
  servicesPerformed: z.array(z.string()),
  mscStrings: z.array(z.string()),
  servicesGC: z.boolean(),
  servicesWaterMitigation: z.boolean(),
  servicesRoofing: z.boolean(),
  servicesBoardupTarping: z.boolean(),
  servicesContents: z.boolean(),
  servicesFireSmoke: z.boolean(),
  servicesMold: z.boolean(),
  servicesPlumbing: z.boolean(),
  servicesTreeRemoval: z.boolean(),
  xactimateAddress: nullableText,
  symbilityId: nullableText,
  micaId: nullableText,
  usesMica: z.boolean().nullable(),
  pocName: nullableText,
  businessPhone: nullableText,
  credentialingEmail: nullableText,
  website: nullableText,
  uniqueId: z.string(),
  masterElite: z.boolean(),
  uniqueIdOwensCorning: nullableText,
  platinumPreferred: z.boolean(),
  clientCompliance: z.partialRecord(clientSchema, complianceStatusSchema),
  uniqueIdContractorConnection: nullableText,
  clientInsuranceStatus: z.enum(INSURANCE_STATUSES).nullable(),
  alPolicyLimits: nullableNumber,
  cplExpDate: nullableText,
  glPolicyLimits: nullableNumber,
  ulPolicyLimits: nullableNumber,
  wcElPolicyLimits: nullableNumber,
  profileGroup: z.enum(PROFILE_GROUPS).nullable(),
  dataIssues: z.array(dataIssueSchema),
  lastSyncedAt: z.string(),
});

/** Structured filters for the profile browser. No free-text search by design. */
export const profileFiltersSchema = z.object({
  state: z.array(z.string()),
  profileStatus: z.array(profileStatusSchema),
  initialClient: z.array(clientSchema),
  services: z.array(z.enum(["Roofing", "GC"])),
  dataIssues: z.array(z.union([dataIssueSchema, z.literal("any"), z.literal("none")])),
});
