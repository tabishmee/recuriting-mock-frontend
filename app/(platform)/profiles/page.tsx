import type { Metadata } from "next";
import { DEFAULT_PAGE_SIZE } from "@/config/constants";
import { PageHeader } from "@/components/layout/page-header";
import { ProfilesTable } from "@/components/profiles/profiles-table";
import { getProfiles, getProfileStateOptions } from "@/lib/data/profiles";
import { parseProfileQuery } from "@/lib/schemas/queries";
import { formatNumber } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Profiles" };

export default async function ProfilesPage({ searchParams }: PageProps<"/profiles">) {
  const query = parseProfileQuery(await searchParams);
  const [page, stateOptions] = await Promise.all([
    getProfiles({ ...query, pageSize: DEFAULT_PAGE_SIZE }),
    getProfileStateOptions(),
  ]);

  return (
    <>
      <PageHeader
        title="Profiles"
        description={`Browse every synced contractor profile. ${formatNumber(page.total)} match the current filters.`}
      />
      <ProfilesTable page={page} sort={query.sort} stateOptions={stateOptions} />
    </>
  );
}
