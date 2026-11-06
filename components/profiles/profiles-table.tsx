"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { DATA_ISSUES } from "@/config/constants";
import { DataTable } from "@/components/data-table/data-table";
import { FacetFilter, ResetFilters } from "@/components/data-table/facet-filter";
import { SearchFilter } from "@/components/data-table/search-filter";
import { usePersistedQuery } from "@/components/data-table/use-persisted-query";
import type { SelectOption } from "@/components/ui/select";
import type { AdvancedFilter, Page, ProfileColumn, ProfileFilterOptions, ProfileRow, SortParam } from "@/lib/types";
import { ActiveFilterChips } from "./advanced-filters/active-filter-chips";
import { AdvancedFiltersSheet } from "./advanced-filters/advanced-filters-sheet";
import { buildProfileColumns, PROFILE_DEFAULT_COLUMNS, PROFILE_MAX_COLUMNS } from "./profile-columns";

const FILTER_PARAMS = ["search", "status", "state", "initialClient", "services", "employees", "country", "dataIssues", "filters"];
/** Filters, sort and page survive opening a record or leaving the page, until the user clears them. */
const REMEMBERED_PARAMS = [...FILTER_PARAMS, "sort", "page"];
const COLUMN_PREFERENCES = { storageKey: "profiles.columns.v1", defaults: PROFILE_DEFAULT_COLUMNS, max: PROFILE_MAX_COLUMNS };

const withCounts = (facet: ProfileFilterOptions["status"], label = (value: string) => value): SelectOption[] =>
  facet.map(({ value, count }) => ({ value, label: label(value), count }));

type ProfilesTableProps = {
  page: Page<ProfileRow>;
  sort: SortParam;
  options: ProfileFilterOptions;
  catalog: ProfileColumn[];
  advanced: AdvancedFilter[];
};

export function ProfilesTable({ page, sort, options, catalog, advanced }: ProfilesTableProps) {
  const router = useRouter();
  const restoring = usePersistedQuery("profiles.filters.v1", REMEMBERED_PARAMS);
  const columns = useMemo(() => buildProfileColumns(catalog), [catalog]);
  const issueOptions: SelectOption[] = [
    { value: "any", label: "Any issue" },
    { value: "none", label: "No issues" },
    ...withCounts(options.dataIssues, (value) => DATA_ISSUES[value as keyof typeof DATA_ISSUES] ?? value),
  ];

  return (
    <div aria-busy={restoring} className={restoring ? "pointer-events-none opacity-50 transition-opacity" : undefined}>
      <DataTable
        label="Profiles"
        columns={columns}
        data={page.rows}
        total={page.total}
        page={page.page}
        pageSize={page.pageSize}
        sort={sort}
        getRowId={(row) => row.id}
        columnPreferences={COLUMN_PREFERENCES}
        onRowClick={(row) => router.push(`/profiles/${row.id}`)}
        emptyMessage="No profiles match this search and these filters."
        toolbar={
          <>
            <SearchFilter placeholder="Search name, email, city, owner…" />
            <FacetFilter param="status" label="Status" options={withCounts(options.status)} />
            <FacetFilter param="state" label="State" options={withCounts(options.state)} />
            <FacetFilter param="initialClient" label="Initial client" options={withCounts(options.initialClient)} />
            <FacetFilter param="services" label="Services" options={withCounts(options.services)} />
            <FacetFilter param="dataIssues" label="Data issues" options={issueOptions} />
            <ResetFilters params={FILTER_PARAMS} />
          </>
        }
        toolbarEnd={<AdvancedFiltersSheet catalog={catalog} applied={advanced} />}
        toolbarBottom={<ActiveFilterChips catalog={catalog} applied={advanced} />}
      />
    </div>
  );
}
