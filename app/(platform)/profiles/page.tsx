import type { Metadata } from "next";
import { DEFAULT_PAGE_SIZE } from "@/config/constants";
import { ServiceUnavailable } from "@/components/feedback/service-unavailable";
import { PageHeader } from "@/components/layout/page-header";
import { ProfilesTable } from "@/components/profiles/profiles-table";
import { getProfileColumns, getProfileFilterOptions, getProfiles, isProfileServiceUp } from "@/lib/data/profiles";
import { parseProfileQuery } from "@/lib/schemas/queries";
import type { AdvancedFilter, ProfileColumn, SortParam } from "@/lib/types";
import { formatNumber } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Profiles" };

/** Drops sorts and filters that don't match a current column, so an old link can't break the page. */
function sanitize(catalog: ProfileColumn[], sort: SortParam, advanced: AdvancedFilter[]) {
  const columns = new Map(catalog.map((column) => [column.key, column]));
  const safeSort = sort && (sort.id === "profileName" || columns.get(sort.id)?.sortable) ? sort : null;
  const safeFilters = advanced.filter((filter) => columns.get(filter.key)?.filterable);
  return { sort: safeSort, advanced: safeFilters };
}

async function loadProfiles(query: ReturnType<typeof parseProfileQuery>) {
  const [catalog, options] = await Promise.all([getProfileColumns(), getProfileFilterOptions()]);
  const { sort, advanced } = sanitize(catalog, query.sort, query.advanced);
  const page = await getProfiles({
    page: query.page,
    pageSize: DEFAULT_PAGE_SIZE,
    sort,
    filters: { ...query.filters, filters: advanced.length ? JSON.stringify(advanced) : undefined },
  });
  return { catalog, options, sort, advanced, page };
}

export default async function ProfilesPage({ searchParams }: PageProps<"/profiles">) {
  const query = parseProfileQuery(await searchParams);
  let data: Awaited<ReturnType<typeof loadProfiles>>;
  try {
    data = await loadProfiles(query);
  } catch (error) {
    if (!(await isProfileServiceUp())) return <ServiceUnavailable what="Profiles" />;
    throw error;
  }
  const { catalog, options, sort, advanced, page } = data;

  return (
    <>
      <PageHeader
        title="Profiles"
        wideDescription
        description={`${formatNumber(page.total)} of ${formatNumber(options.total)} profiles match. The Zoho report has ${formatNumber(options.totalRows)} rows (one per owner); each company is listed once.`}
      />
      <ProfilesTable page={page} sort={sort} options={options} catalog={catalog} advanced={advanced} />
    </>
  );
}
