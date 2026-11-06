import { cacheLife, cacheTag } from "next/cache";
import { ApiError } from "@/lib/api/client";
import { profilesApi, type ProfileListParams } from "@/lib/api/profiles";
import { isApiHealthy } from "@/lib/api/server";
import type { ColumnOptions, Page, ProfileColumn, ProfileDetail, ProfileFilterOptions, ProfileRow } from "@/lib/types";
import { readDb } from "./db";

export type ProfileQuery = ProfileListParams;

// Synced data changes only when a Zoho sync runs, so short-lived caches are safe. The API caches too.
const PAGE_LIFE = { stale: 30, revalidate: 60, expire: 300 };
const REFERENCE_LIFE = { stale: 60, revalidate: 300, expire: 3600 };

/** One page of synced profiles, already searched, filtered and sorted by the API. Null when the API rejects the filters. */
export async function getProfiles(query: ProfileQuery): Promise<Page<ProfileRow> | null> {
  "use cache";
  cacheLife(PAGE_LIFE);
  cacheTag("profiles");
  try {
    const { data, meta } = await profilesApi.list(query);
    return { rows: data, total: meta.total, page: meta.page, pageSize: meta.pageSize };
  } catch (error) {
    if (error instanceof ApiError && error.status === 400) return null;
    throw error;
  }
}

export async function getProfile(id: string): Promise<ProfileDetail | null> {
  "use cache";
  cacheLife(PAGE_LIFE);
  cacheTag("profiles");
  try {
    return await profilesApi.get(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function getProfileFilterOptions(): Promise<ProfileFilterOptions> {
  "use cache";
  cacheLife(REFERENCE_LIFE);
  cacheTag("profiles");
  return profilesApi.filterOptions();
}

/** Every column the table can show and filter on. */
export async function getProfileColumns(): Promise<ProfileColumn[]> {
  "use cache";
  cacheLife(REFERENCE_LIFE);
  cacheTag("profiles");
  return profilesApi.columns();
}

export async function getProfileColumnOptions(key: string, search?: string): Promise<ColumnOptions> {
  "use cache";
  cacheLife(REFERENCE_LIFE);
  cacheTag("profiles");
  return profilesApi.columnOptions(key, search);
}

/** Used after a failed load to tell "backend is down" apart from other errors. */
export const isProfileServiceUp = isApiHealthy;

/** Overview counts still come from the demo dataset that powers campaign matching. */
export async function getProfileStats() {
  return readDb((db) => {
    const byIssue: Record<string, number> = {};
    let flagged = 0;
    for (const profile of db.profiles) {
      if (profile.dataIssues.length) flagged += 1;
      for (const issue of profile.dataIssues) byIssue[issue] = (byIssue[issue] ?? 0) + 1;
    }
    return { total: db.profiles.length, flagged, byIssue };
  });
}
