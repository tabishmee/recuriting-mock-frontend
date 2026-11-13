import { connection } from "next/server";
import { cacheLife } from "next/cache";
import { ApiError } from "@/lib/api/client";
import { isApiHealthy } from "@/lib/api/server";
import { syncApi, type SyncRunsParams } from "@/lib/api/sync";
import type { Page, SyncRun, SyncStatus } from "@/lib/types";
import { realNow } from "@/lib/utils/clock";
import { resolveDateRange, type DateFilter } from "@/lib/utils/date-range";

/** Always fresh: the page polls this while a sync runs. */
export async function getSyncStatus(): Promise<SyncStatus> {
  await connection();
  return syncApi.status();
}

export async function getSyncRuns({ dates, ...params }: SyncRunsParams & { dates?: DateFilter }): Promise<Page<SyncRun>> {
  await connection();
  // "Today" depends on the clock, so it is worked out per request.
  const filters = dates ? { ...params.filters, ...resolveDateRange(dates, realNow()) } : params.filters;
  const { data, meta } = await syncApi.runs({ ...params, filters });
  return { rows: data, total: meta.total, page: meta.page, pageSize: meta.pageSize };
}

export async function getSyncRun(id: string): Promise<SyncRun | null> {
  await connection();
  try {
    return await syncApi.run(id);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) return null;
    throw error;
  }
}

/** For the top bar on every page: briefly cached, and null when the API can't be reached. */
export async function getSyncSummary(): Promise<Pick<SyncStatus, "running" | "lastRun"> | null> {
  "use cache";
  cacheLife({ stale: 5, revalidate: 5, expire: 30 });
  try {
    const { running, lastRun } = await syncApi.status();
    return { running, lastRun };
  } catch {
    return null;
  }
}

export const isSyncServiceUp = isApiHealthy;
