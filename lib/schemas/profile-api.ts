import { z } from "zod";
import { dataIssueSchema } from "./profile";

const text = z.string().nullable();
const list = z.array(z.string());

/** Keeps the flags this app knows how to label and ignores any new ones. */
const dataIssues = z
  .array(z.string())
  .transform((values) => values.flatMap((value) => (dataIssueSchema.safeParse(value).success ? [dataIssueSchema.parse(value)] : [])));

const num = z.number().nullable();
const bool = z.boolean().nullable();

/** A value that failed cleaning during the sync; the raw text from Zoho is kept. */
const flaggedSchema = z.object({ field: z.string(), label: z.string(), raw: z.string(), problem: z.string() });

/** Every related row carries its id, how many identical rows Zoho had, and its flagged values. */
const related = <T extends z.ZodRawShape>(shape: T) =>
  z.array(z.object({ id: z.string(), copies: z.number(), flagged: z.array(flaggedSchema), ...shape }));

export const personRowSchema = {
  name: text, firstName: text, lastName: text, email: text, phone: text, role: text,
  bgcCompany: text, bgcStatus: text, bgcResults: text, bgcAdjudicationCode: num, bgcPackages: list,
  bgcOrderedOn: text, bgcCompletedOn: text, bgcExpiresOn: text,
};

/** Dates are YYYY-MM-DD strings; numbers and booleans keep their types. */
export const profileFieldValueSchema = z.union([z.string(), z.number(), z.boolean(), z.array(z.string())]).nullable();

export const profileDetailSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: text,
  legalName: text,
  dba: text,
  city: text,
  state: text,
  country: text,
  initialClient: text,
  email: text,
  phone: text,
  website: text,
  dataIssues,
  /** Quick service groups (GC, Roofing, ...). */
  services: list,
  /** Every profile field, keyed like the column catalog. */
  values: z.record(z.string(), profileFieldValueSchema),
  /** The profile fields grouped for display, in order. */
  sections: z.array(z.object({ title: z.string(), fields: z.array(z.object({ key: z.string(), label: z.string(), type: z.string() })) })),
  flagged: z.array(flaggedSchema),
  counts: z.record(z.string(), z.number()),
  personnel: related(personRowSchema),
  licenses: related({
    licenseType: text, state: text, status: text, licenseNumber: text, holderName: text, servicesCovered: list,
    expiresOn: text, verifiedOn: text, uploadedOn: text, uploadFile: text, verificationUrl: text, notes: text,
  }),
  certifications: related({
    certType: text, issuingEntity: text, compliance: text, status: text, certNumber: text, holderName: text,
    expiresOn: text, verifiedOn: text, uploadFile: text, verificationFile: text, verificationUrl: text, notes: text,
  }),
  clientSections: related({
    program: text, prequalManaged: bool, uniqueId: text, complianceStatus: text, complianceIssues: list, complianceIssueCount: num,
    serviceCategories: list, vendorType: text, pocName: text, pocEmail: text, pocPhone: text, altPocName: text, altPocEmail: text, altPocPhone: text,
  }),
  fortifiedPersonnel: related({
    name: text, email: text, phone: text, designationType: text, expertiseTypes: text, activationStatus: text, agreementStatus: text,
    agreementCompletedOn: text, agreementFile: text, examCompletedOn: text, examPendingOn: text, providerId: text, uniqueId: text,
    prequalManaged: bool, notes: text,
  }),
  coiRequests: related({ certHolder: text, coverageTypes: list, expiresOn: text, agentEmail: text, status: text, summaryReport: text }),
  icuUploads: related({
    certHolder: text, certHolderEntered: text, coverageTypes: list, coverageTypesEntered: text, agencyName: text,
    agentEmail: text, agentPhone: text, needsReview: bool, uploadedOn: text,
  }),
  updatedAt: z.string(),
  syncedAt: z.string(),
});

const facet = z.array(z.object({ value: z.string(), count: z.number() }));

export const profileFilterOptionsSchema = z.object({
  /** Profiles (one per company). */
  total: z.number(),
  /** Rows across all 8 synced tables. */
  totalRows: z.number(),
  status: facet,
  state: facet,
  initialClient: facet,
  country: facet,
  employees: facet,
  services: facet,
  dataIssues: facet,
});

export const paginatedSchema = <T extends z.ZodType>(item: T) =>
  z.object({
    data: z.array(item),
    meta: z.object({ page: z.number(), pageSize: z.number(), total: z.number(), totalPages: z.number() }),
  });

export const dataSchema = <T extends z.ZodType>(item: T) => z.object({ data: item });

/** A list row: derived values plus the requested columns, keyed like the column catalog. */
export const profileRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  services: list,
  dataIssues,
  owners: list,
  values: z.record(z.string(), z.string().nullable()),
});

export const profileColumnSchema = z.object({
  key: z.string(),
  label: z.string(),
  section: z.string(),
  kind: z.enum(["text", "facet", "date", "number"]),
  sortable: z.boolean(),
  filterable: z.boolean(),
});

export const columnOptionsSchema = z.object({ options: facet, empty: z.number() });

/** Marks "value is empty" inside an `in` filter (matches the API). */
export const EMPTY_FILTER_VALUE = "__empty__";

export const advancedFilterSchema = z.object({
  key: z.string().min(1).max(80),
  op: z.enum(["in", "contains", "notContains", "empty", "notEmpty", "between"]),
  values: z.array(z.string().max(200)).max(250),
});
