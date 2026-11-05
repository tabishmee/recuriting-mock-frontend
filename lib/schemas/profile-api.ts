import { z } from "zod";
import { dataIssueSchema } from "./profile";

const text = z.string().nullable();
const list = z.array(z.string());

/** Keeps the flags this app knows how to label and ignores any new ones. */
const dataIssues = z
  .array(z.string())
  .transform((values) => values.flatMap((value) => (dataIssueSchema.safeParse(value).success ? [dataIssueSchema.parse(value)] : [])));

/** The fields shared by list items and the detail view. */
const profileSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  legalName: text,
  dba: text,
  status: text,
  city: text,
  state: text,
  country: text,
  initialClient: text,
  activeClients: list,
  services: list,
  email: text,
  phone: text,
  employees: text,
  yearFounded: text,
  dataIssues,
  modifiedAt: text,
});

const clientStatus = z.object({ client: z.string(), status: z.string() });

export const profileDetailSchema = profileSummarySchema.omit({ services: true }).extend({
  syncedAt: z.string(),
  company: z.object({
    legalName: text,
    dba: text,
    profileGroup: text,
    website: text,
    yearFounded: text,
    yearsInBusiness: z.number().nullable(),
    employees: text,
  }),
  location: z.object({ address: text, city: text, state: text, zip: text, country: text, stateByZip: text, countyByZip: text }),
  contact: z.object({ pocName: text, phone: text, email: text }),
  owners: z.array(z.object({ name: text, phone: text, email: text, bgcProfileId: text })),
  services: z.object({ offered: list, performed: list, emergencyServices: text }),
  clients: z.object({
    initialClient: text,
    active: list,
    additionalPrograms: list,
    compliance: z.array(clientStatus),
    insurance: z.array(clientStatus),
  }),
  compliance: z.object({ backgroundCheckLevel: text, financialScreenStatus: text, certifications: list, licenses: list }),
  insurance: z.object({
    alLimits: text,
    glLimits: text,
    ulLimits: text,
    wcElLimits: text,
    cplExpDate: text,
    cplExpired: z.boolean(),
  }),
  technology: z.object({ xactimateAddress: text, symbilityId: text, micaId: text, usesMica: text, platforms: list }),
  manufacturers: z.object({
    gafUniqueId: text,
    gafMasterElite: text,
    owensCorningUniqueId: text,
    owensCorningPlatinumPreferred: text,
    contractorConnectionUniqueId: text,
  }),
  recruiting: z.object({ areasOfNeed: list, notInterestedIn: list }),
});

const facet = z.array(z.object({ value: z.string(), count: z.number() }));

export const profileFilterOptionsSchema = z.object({
  /** Profiles (one per company). */
  total: z.number(),
  /** Report rows (one per owner). */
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

/** A list row: derived values plus every report column, keyed like the column catalog. */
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
  kind: z.enum(["text", "facet", "date"]),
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
