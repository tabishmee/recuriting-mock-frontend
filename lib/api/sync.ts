import "server-only";
import { dataSchema, paginatedSchema } from "@/lib/schemas/profile-api";
import { syncRunSchema, syncScheduleSchema, syncStatusSchema } from "@/lib/schemas/sync-api";
import type { SyncRunFilters, SyncScheduleForm } from "@/lib/types";
import { api } from "./server";

export type SyncRunsParams = { page: number; pageSize: number; filters: SyncRunFilters };

const runsSchema = paginatedSchema(syncRunSchema);
const runSchema = dataSchema(syncRunSchema);

export const syncApi = {
  status: async () => (await api.get("/sync/status", { schema: dataSchema(syncStatusSchema) })).data,

  runs: ({ page, pageSize, filters }: SyncRunsParams) => api.get("/sync/runs", { schema: runsSchema, query: { page, pageSize, ...filters } }),

  run: async (id: string) => (await api.get(`/sync/runs/${encodeURIComponent(id)}`, { schema: runSchema })).data,

  start: async (body: { dryRun: boolean; triggeredBy: string }) => (await api.post("/sync/runs", { schema: runSchema, body })).data,

  saveSchedule: async (body: SyncScheduleForm & { updatedBy: string }) =>
    (await api.put("/sync/schedule", { schema: dataSchema(syncScheduleSchema), body })).data,
};
