"use client";

import { Check, RotateCcw } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { MATCH_STATUSES } from "@/config/constants";
import { DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { setResultOverrideAction } from "@/lib/actions/campaigns";
import type { CampaignResultRow } from "@/lib/data/campaign-results";
import type { MatchStatus } from "@/lib/types";
import { keysOf } from "@/lib/utils/enum";

/** Sets or clears a manual status for one profile; returns an error message on failure. */
export async function changeResultStatus(campaignId: string, row: CampaignResultRow, status: MatchStatus): Promise<string | null> {
  // Choosing the computed status again simply removes the override.
  const result = await setResultOverrideAction({
    campaignId,
    profileId: row.profileId,
    status: status === row.computedStatus ? null : status,
  });
  return result.ok ? null : result.error;
}

/** Menu entries shared by the results table and the board card menu. */
export function ResultStatusMenuItems({ campaignId, row }: { campaignId: string; row: CampaignResultRow }) {
  const [, startTransition] = useTransition();

  const set = (status: MatchStatus) =>
    startTransition(async () => {
      const error = await changeResultStatus(campaignId, row, status);
      if (error) toast.error(error);
      else toast.success(`${row.company}: ${MATCH_STATUSES[status]}`);
    });

  return (
    <>
      <DropdownMenuLabel>Set status</DropdownMenuLabel>
      {keysOf(MATCH_STATUSES).map((status) => (
        <DropdownMenuItem key={status} onSelect={() => set(status)}>
          <span className="grid size-4 place-items-center">{row.status === status ? <Check /> : null}</span>
          {MATCH_STATUSES[status]}
          {status === row.computedStatus ? <span className="ml-auto text-xs text-ink-muted">computed</span> : null}
        </DropdownMenuItem>
      ))}
      {row.override ? (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => set(row.computedStatus)}>
            <RotateCcw /> Reset to computed
          </DropdownMenuItem>
        </>
      ) : null}
    </>
  );
}
