import { z } from "zod";
import type { CampaignFilters, ProfileFilters, RunFilters } from "@/lib/types";
import { campaignStatusSchema, campaignTypeSchema, matchStatusSchema } from "./campaign";
import { RECIPIENT_FILTERS, RESPONSE_FILTERS } from "./email-api";
import { advancedFilterSchema } from "./profile-api";
import { dataIssueFilterSchema, profileServiceSchema } from "./profile";
import { DATE_PRESETS, parseDay, type DateFilter, type DatePreset } from "@/lib/utils/date-range";
import { runStatusSchema, runTypeSchema } from "./run";
import { roleSchema, userStatusSchema } from "./users";

/**
 * URL search-param parsers for list pages. Every parser is forgiving: bad or
 * unknown values fall back to defaults instead of erroring the page.
 */

type RawParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
const flatten = (params: RawParams) => Object.fromEntries(Object.entries(params).map(([key, value]) => [key, first(value)]));

/** Comma-separated list param that silently drops values the item schema rejects. */
function csv<T extends z.ZodType>(item: T) {
  return z
    .string()
    .optional()
    .transform((raw) =>
      (raw ? raw.split(",") : []).flatMap((value) => {
        const parsed = item.safeParse(value);
        return parsed.success ? [parsed.data] : [];
      }),
    );
}

const pageSchema = z.coerce.number().int().min(1).catch(1);

const sortSchema = z
  .string()
  .regex(/^[\w.]+\.(asc|desc)$/)
  .transform((raw) => {
    const split = raw.lastIndexOf(".");
    return { id: raw.slice(0, split), desc: raw.slice(split + 1) === "desc" };
  })
  .nullable()
  .catch(null);

export type SortParam = z.output<typeof sortSchema>;

function baseQuery(params: RawParams) {
  return { page: pageSchema.parse(first(params.page)), sort: sortSchema.parse(first(params.sort) ?? null) };
}

const filterValue = z.string().trim().min(1).max(120);

const profileFilterQuery = z.object({
  search: z
    .string()
    .trim()
    .max(200)
    .optional()
    .catch(undefined)
    .transform((value) => value || undefined),
  status: csv(filterValue),
  state: csv(filterValue),
  initialClient: csv(filterValue),
  country: csv(filterValue),
  employees: csv(filterValue),
  services: csv(profileServiceSchema),
  dataIssues: csv(dataIssueFilterSchema),
}) satisfies z.ZodType<ProfileFilters, unknown>;

const campaignFilterQuery = z.object({
  type: csv(campaignTypeSchema),
  status: csv(campaignStatusSchema),
}) satisfies z.ZodType<CampaignFilters, unknown>;

const runFilterQuery = z.object({
  type: csv(runTypeSchema),
  status: csv(runStatusSchema),
}) satisfies z.ZodType<RunFilters, unknown>;

/** Advanced filters from `?filters=[...]`. Anything malformed is dropped rather than failing the page. */
export function parseAdvancedFilters(raw: string | undefined) {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.flatMap((item) => {
          const filter = advancedFilterSchema.safeParse({ values: [], ...(typeof item === "object" ? item : {}) });
          return filter.success ? [filter.data] : [];
        })
      : [];
  } catch {
    return [];
  }
}

const columnIdsSchema = z
  .string()
  .regex(/^[A-Za-z0-9,]{1,2000}$/)
  .optional()
  .catch(undefined);

/** Profile list state. Sort ids and column ids are checked against the column catalog by the page. */
export function parseProfileQuery(params: RawParams) {
  const { page, sort } = baseQuery(params);
  return {
    page,
    sort: sort && /^[A-Za-z0-9]+$/.test(sort.id) ? sort : null,
    /** `?cols=status,licenseType`: the columns to show instead of the remembered ones. */
    columns: columnIdsSchema.parse(first(params.cols)),
    filters: profileFilterQuery.parse(flatten(params)),
    advanced: parseAdvancedFilters(first(params.filters)),
  };
}

const syncRunFilterQuery = z.object({
  status: csv(z.enum(["running", "succeeded", "failed"])),
  trigger: csv(z.enum(["manual", "schedule", "cli"])),
  mode: csv(z.enum(["sync", "dry_run"])),
});

/** `?date=today` or `?from=2026-11-01&to=2026-11-13`; a quick range wins over custom days. */
function parseDateFilter(params: RawParams): DateFilter {
  const preset = first(params.date);
  if (preset && preset in DATE_PRESETS) return { preset: preset as DatePreset };
  const day = (value: string | undefined) => (parseDay(value) === null ? undefined : value);
  return { from: day(first(params.from)), to: day(first(params.to)) };
}

export function parseSyncRunQuery(params: RawParams) {
  return { page: pageSchema.parse(first(params.page)), filters: syncRunFilterQuery.parse(flatten(params)), dates: parseDateFilter(params) };
}

export function parseCampaignQuery(params: RawParams) {
  return { ...baseQuery(params), filters: campaignFilterQuery.parse(flatten(params)) };
}

export function parseRunQuery(params: RawParams) {
  return { ...baseQuery(params), filters: runFilterQuery.parse(flatten(params)) };
}

export const resultTabSchema = z.union([matchStatusSchema, z.enum(["all", "review"])]).catch("all");

export function parseResultQuery(params: RawParams) {
  return { ...baseQuery(params), tab: resultTabSchema.parse(first(params.tab)) };
}

const viewSchema = z.enum(["table", "board"]).catch("table");

export function parseView(params: RawParams) {
  return viewSchema.parse(first(params.view));
}

export function parseSelectedId(params: RawParams, key = "id") {
  return first(params[key]) ?? null;
}

const recipientQuery = z.object({
  page: pageSchema,
  status: z.enum(RECIPIENT_FILTERS).catch("all"),
  response: z.enum(RESPONSE_FILTERS).catch("all"),
  search: z.string().trim().max(100).optional().catch(undefined).transform((value) => value || undefined),
});

/** Email tab recipients: `?status=opened&response=interested&search=roof&page=2`. */
export function parseRecipientQuery(params: RawParams) {
  return recipientQuery.parse(flatten(params));
}

const userQuery = z.object({
  page: pageSchema,
  q: z.string().trim().max(100).optional().catch(undefined).transform((value) => value || undefined),
  role: roleSchema.optional().catch(undefined),
  status: userStatusSchema.optional().catch(undefined),
});

/** Users & Roles: `?q=ava&role=recruiter&status=invited&page=2`. */
export function parseUserQuery(params: RawParams) {
  return userQuery.parse(flatten(params));
}
