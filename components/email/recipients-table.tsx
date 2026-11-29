"use client";

import { useCallback, useMemo, useState } from "react";
import { DataTable } from "@/components/data-table/data-table";
import { SearchFilter } from "@/components/data-table/search-filter";
import { useSharedUrlState } from "@/components/data-table/url-state-context";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import type { EmailRecipient } from "@/lib/data/email";
import { RECIPIENT_FILTERS, RESPONSE_FILTERS } from "@/lib/schemas/email-api";
import type { Page } from "@/lib/types";
import {
  RECIPIENT_FILTER_LABELS,
  RESPONSE_FILTER_LABELS,
  type RecipientFilter,
  type ResponseFilter,
} from "./email-status";
import { createRecipientColumns } from "./recipient-columns";
import { RecipientDialog } from "./recipient-dialog";

const STATUS_OPTIONS = RECIPIENT_FILTERS.map((value) => ({
  value,
  label: RECIPIENT_FILTER_LABELS[value],
}));
const RESPONSE_OPTIONS = RESPONSE_FILTERS.map((value) => ({
  value,
  label: value === "all" ? "All" : RESPONSE_FILTER_LABELS[value],
}));

type RecipientsTableProps = {
  campaignId: string;
  page: Page<EmailRecipient>;
  status: RecipientFilter;
  response: ResponseFilter;
};

/** Status and response quick filters, both kept in the URL. */
function RecipientFilters({
  status,
  response,
}: Pick<RecipientsTableProps, "status" | "response">) {
  const { setParams } = useSharedUrlState();
  return (
    <>
      <SearchFilter placeholder="Search company or email" />
      <Select
        aria-label="Filter by email status"
        value={status}
        onValueChange={(next) =>
          setParams({ status: next === "all" ? null : next })
        }
        options={STATUS_OPTIONS}
        className="h-8 w-36 text-xs"
      />
      <SegmentedControl
        aria-label="Filter by response"
        size="sm"
        value={response}
        options={RESPONSE_OPTIONS}
        onValueChange={(next) =>
          setParams({ response: next === "all" ? null : next })
        }
      />
    </>
  );
}

/** Everyone in the campaign's emails; a row opens that person's details in a modal. */
export function RecipientsTable({
  campaignId,
  page,
  status,
  response,
}: RecipientsTableProps) {
  const [open, setOpen] = useState(false);
  // Kept after closing, so the modal still has its content while it animates out.
  const [index, setIndex] = useState(0);
  const view = useCallback(
    (recipient: EmailRecipient) => {
      setIndex(Math.max(0, page.rows.findIndex((row) => row.profileId === recipient.profileId)));
      setOpen(true);
    },
    [page.rows],
  );
  const columns = useMemo(() => createRecipientColumns(campaignId, view), [campaignId, view]);
  return (
    <>
      <RecipientDialog
        campaignId={campaignId}
        recipient={page.rows[Math.min(index, page.rows.length - 1)]}
        open={open}
        onOpenChange={setOpen}
        position={{ index, total: page.rows.length }}
        onStep={(delta) =>
          setIndex((at) =>
            Math.min(page.rows.length - 1, Math.max(0, at + delta)),
          )
        }
      />
      <DataTable
        label="Email recipients"
        columns={columns}
        data={page.rows}
        total={page.total}
        page={page.page}
        pageSize={page.pageSize}
        sort={null}
        getRowId={(row) => row.profileId}
        onRowClick={view}
        emptyMessage="No recipients match these filters."
        showColumnToggle={false}
        toolbar={<RecipientFilters status={status} response={response} />}
      />
    </>
  );
}
