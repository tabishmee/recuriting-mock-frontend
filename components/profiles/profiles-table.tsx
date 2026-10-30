"use client";

import { useRouter } from "next/navigation";
import { CLIENTS, DATA_ISSUES, PROFILE_STATUSES } from "@/config/constants";
import { DataTable } from "@/components/data-table/data-table";
import { FacetFilter, ResetFilters } from "@/components/data-table/facet-filter";
import type { ProfileListItem } from "@/lib/data/profiles";
import type { Page, SortParam } from "@/lib/types";
import { toOptions } from "@/lib/utils/enum";
import { PROFILE_COLUMNS, PROFILE_DEFAULT_HIDDEN } from "./profile-columns";

const FILTER_PARAMS = ["state", "profileStatus", "initialClient", "services", "dataIssues"];

const STATUS_OPTIONS = toOptions(PROFILE_STATUSES);
const CLIENT_OPTIONS = toOptions(CLIENTS);
const SERVICE_OPTIONS = [
  { value: "Roofing", label: "Roofing" },
  { value: "GC", label: "GC" },
];
const ISSUE_OPTIONS = [
  { value: "any", label: "Any issue" },
  { value: "none", label: "No issues" },
  ...toOptions(DATA_ISSUES),
];

type ProfilesTableProps = { page: Page<ProfileListItem>; sort: SortParam; stateOptions: string[] };

export function ProfilesTable({ page, sort, stateOptions }: ProfilesTableProps) {
  const router = useRouter();
  return (
    <DataTable
      label="Profiles"
      columns={PROFILE_COLUMNS}
      data={page.rows}
      total={page.total}
      page={page.page}
      pageSize={page.pageSize}
      sort={sort}
      getRowId={(row) => row.id}
      initialHidden={PROFILE_DEFAULT_HIDDEN}
      onRowClick={(row) => router.push(`/profiles/${row.id}`)}
      emptyMessage="No profiles match these filters."
      toolbar={
        <>
          <FacetFilter param="state" label="State" options={toOptions(stateOptions)} />
          <FacetFilter param="profileStatus" label="Profile status" options={STATUS_OPTIONS} />
          <FacetFilter param="initialClient" label="Initial client" options={CLIENT_OPTIONS} />
          <FacetFilter param="services" label="Services" options={SERVICE_OPTIONS} />
          <FacetFilter param="dataIssues" label="Data issues" options={ISSUE_OPTIONS} />
          <ResetFilters params={FILTER_PARAMS} />
        </>
      }
    />
  );
}
