import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { ApiError } from "@/lib/api/client";
import { profilesApi, type ProfileListParams } from "@/lib/api/profiles";
import { isApiHealthy } from "@/lib/api/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import type { ColumnOptions, Page, ProfileColumn, ProfileDetail, ProfileFilterOptions, ProfileRow } from "@/lib/types";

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

/** A profile's name for the page title. The read is cached, so the session is confirmed first: an ended one learns nothing. */
export async function getProfileTitle(id: string): Promise<string> {
  // An unreachable API leaves the plain title (the page reports it); a missing or ended session still redirects.
  const user = await getCurrentUser().catch((error: unknown) => (error instanceof ApiError ? null : Promise.reject(error)));
  const profile = user ? await getProfile(id).catch(() => null) : null;
  return profile?.name ?? "Profile";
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

/** Overview counts: all profiles, how many have a data issue, and the count per issue. */
export async function getProfileStats() {
  // Request time only, so a build never depends on the API being awake.
  await connection();
  const [options, flagged] = await Promise.all([
    getProfileFilterOptions(),
    getProfiles({ page: 1, pageSize: 1, sort: null, columns: ["name"], filters: { ...NO_FILTERS, dataIssues: ["any"] } }),
  ]);
  const byIssue = Object.fromEntries(options.dataIssues.map(({ value, count }) => [value, count]));
  return { total: options.total, flagged: flagged?.total ?? 0, byIssue };
}

const NO_FILTERS: ProfileListParams["filters"] = { status: [], state: [], initialClient: [], country: [], employees: [], services: [], dataIssues: [] };
