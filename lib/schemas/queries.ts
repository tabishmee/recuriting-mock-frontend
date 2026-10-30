import { z } from "zod";
import type { CampaignFilters, ProfileFilters, RunFilters } from "@/lib/types";
import { campaignStatusSchema, campaignTypeSchema, matchStatusSchema } from "./campaign";
import { clientSchema, dataIssueSchema, profileStatusSchema } from "./profile";
import { runStatusSchema, runTypeSchema } from "./run";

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

const profileFilterQuery = z.object({
  state: csv(z.string().min(1)),
  profileStatus: csv(profileStatusSchema),
  initialClient: csv(clientSchema),
  services: csv(z.enum(["Roofing", "GC"])),
  dataIssues: csv(z.union([dataIssueSchema, z.literal("any"), z.literal("none")])),
}) satisfies z.ZodType<ProfileFilters, unknown>;

const campaignFilterQuery = z.object({
  type: csv(campaignTypeSchema),
  status: csv(campaignStatusSchema),
}) satisfies z.ZodType<CampaignFilters, unknown>;

const runFilterQuery = z.object({
  type: csv(runTypeSchema),
  status: csv(runStatusSchema),
}) satisfies z.ZodType<RunFilters, unknown>;

export function parseProfileQuery(params: RawParams) {
  return { ...baseQuery(params), filters: profileFilterQuery.parse(flatten(params)) };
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
