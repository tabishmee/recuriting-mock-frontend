import "server-only";
import { z } from "zod";
import {
  columnOptionsSchema,
  dataSchema,
  paginatedSchema,
  profileColumnSchema,
  profileDetailSchema,
  profileFilterOptionsSchema,
  profileRowSchema,
} from "@/lib/schemas/profile-api";
import type { ProfileFilters, SortParam } from "@/lib/types";
import { api } from "./server";

export type ProfileListParams = {
  page: number;
  pageSize: number;
  sort: SortParam;
  filters: ProfileFilters;
  /** Column keys to return values for; without it the API sends every base-profile field. */
  columns?: string[];
};

const listSchema = paginatedSchema(profileRowSchema);
const detailSchema = dataSchema(profileDetailSchema);
const filterOptionsSchema = dataSchema(profileFilterOptionsSchema);
const columnsSchema = dataSchema(z.array(profileColumnSchema));
const optionsSchema = dataSchema(columnOptionsSchema);

export const profilesApi = {
  list: ({ page, pageSize, sort, filters, columns }: ProfileListParams) =>
    api.get("/profiles", {
      schema: listSchema,
      query: { page, pageSize, sort: sort?.id, order: sort ? (sort.desc ? "desc" : "asc") : undefined, columns, ...filters },
    }),

  get: async (id: string) => (await api.get(`/profiles/${encodeURIComponent(id)}`, { schema: detailSchema })).data,

  filterOptions: async () => (await api.get("/profiles/filters", { schema: filterOptionsSchema })).data,

  columns: async () => (await api.get("/profiles/columns", { schema: columnsSchema })).data,

  columnOptions: async (key: string, search?: string) =>
    (await api.get(`/profiles/columns/${encodeURIComponent(key)}/options`, { schema: optionsSchema, query: { search } })).data,
};
