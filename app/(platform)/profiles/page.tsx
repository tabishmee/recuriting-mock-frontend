import { AlertTriangle } from "lucide-react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { DEFAULT_PAGE_SIZE } from "@/config/constants";
import {
  currentProfileKey,
  LEGACY_PROFILE_KEYS,
  PROFILE_COLUMNS_COOKIE,
  PROFILE_DEFAULT_COLUMNS,
  PROFILE_MAX_COLUMNS,
  PROFILE_NAME_COLUMN,
} from "@/config/profile-columns";
import { ServiceUnavailable } from "@/components/feedback/service-unavailable";
import { PageHeader } from "@/components/layout/page-header";
import { ProfilesTable } from "@/components/profiles/profiles-table";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getProfileColumns, getProfileFilterOptions, getProfiles, isProfileServiceUp } from "@/lib/data/profiles";
import { parseProfileQuery } from "@/lib/schemas/queries";
import type { AdvancedFilter, ProfileColumn, SortParam } from "@/lib/types";
import { resolveColumnIds } from "@/lib/utils/columns";
import { formatNumber } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Profiles" };

/** Maps old keys and drops sorts and filters that don't match a current column, so an old link can't break the page. */
function sanitize(catalog: ProfileColumn[], sort: SortParam, advanced: AdvancedFilter[]) {
  const columns = new Map(catalog.map((column) => [column.key, column]));
  const sortId = sort ? currentProfileKey(sort.id) : null;
  const safeSort = sort && sortId && columns.get(sortId)?.sortable ? { ...sort, id: sortId } : null;
  const safeFilters = advanced
    .map((filter) => ({ ...filter, key: currentProfileKey(filter.key) }))
    .filter((filter) => columns.get(filter.key)?.filterable);
  return { sort: safeSort, advanced: safeFilters };
}

type ProfileQuery = ReturnType<typeof parseProfileQuery>;

async function loadProfiles(query: ProfileQuery, columnCookie: string | null) {
  // Profile reads are cached, so the session is confirmed here (once per request).
  const [catalog, options] = await Promise.all([getProfileColumns(), getProfileFilterOptions(), getCurrentUser()]);
  const { sort, advanced } = sanitize(catalog, query.sort, query.advanced);
  // Values come back only for the visible columns, which keeps related-table lookups to what is shown.
  const hideable = new Set(catalog.flatMap((column) => (column.key === PROFILE_NAME_COLUMN ? [] : [column.key])));
  const columns = resolveColumnIds(
    { url: query.columns, remembered: columnCookie },
    { valid: hideable, defaults: PROFILE_DEFAULT_COLUMNS, max: PROFILE_MAX_COLUMNS, aliases: LEGACY_PROFILE_KEYS },
  );
  const load = (filters: AdvancedFilter[]) =>
    getProfiles({
      page: query.page,
      pageSize: DEFAULT_PAGE_SIZE,
      sort,
      columns: columns.length ? columns : [PROFILE_NAME_COLUMN],
      filters: { ...query.filters, filters: filters.length ? JSON.stringify(filters) : undefined },
    });
  const page = await load(advanced);
  if (page) return { catalog, options, sort, advanced, page, rejected: false };
  // The API refused an advanced filter: show results without them rather than crashing the page.
  const fallback = await load([]);
  if (!fallback) throw new Error("The profiles API rejected the search or quick filters.");
  return { catalog, options, sort, advanced: [], page: fallback, rejected: true };
}

/** The current URL without advanced filters, for the "remove" link. */
function withoutAdvanced(params: Awaited<PageProps<"/profiles">["searchParams"]>) {
  const next = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key === "filters" || key === "page" || value === undefined) continue;
    (Array.isArray(value) ? value : [value]).forEach((item) => next.append(key, item));
  }
  const query = next.toString();
  return query ? `/profiles?${query}` : "/profiles";
}

export default async function ProfilesPage({ searchParams }: PageProps<"/profiles">) {
  const params = await searchParams;
  const query = parseProfileQuery(params);
  const columnCookie = (await cookies()).get(PROFILE_COLUMNS_COOKIE)?.value ?? null;
  let data: Awaited<ReturnType<typeof loadProfiles>>;
  try {
    data = await loadProfiles(query, columnCookie);
  } catch (error) {
    if (!(await isProfileServiceUp())) return <ServiceUnavailable what="Profiles" />;
    throw error;
  }
  const { catalog, options, sort, advanced, page, rejected } = data;
  const matched =
    page.total === options.total
      ? `${formatNumber(options.total)} profiles`
      : `${formatNumber(page.total)} of ${formatNumber(options.total)} profiles match`;

  return (
    <>
      <PageHeader
        title="Profiles"
        wideDescription
        description={`${matched} · ${formatNumber(options.totalRows)} rows synced from 8 Zoho tables`}
      />
      {rejected ? (
        <p role="alert" className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">
          <AlertTriangle aria-hidden className="size-4 shrink-0" />
          <span className="flex-1">One of the advanced filters couldn&apos;t be applied, so they are ignored and all matching profiles are shown.</span>
          <Link href={withoutAdvanced(params)} replace className="font-medium underline underline-offset-2">
            Remove advanced filters
          </Link>
        </p>
      ) : null}
      <ProfilesTable page={page} sort={sort} options={options} catalog={catalog} advanced={advanced} columnCookie={columnCookie} />
    </>
  );
}
