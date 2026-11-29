"use client";

import Link from "next/link";
import { MATCH_STATUSES } from "@/config/constants";
import { useCan } from "@/components/auth/permissions-provider";
import { ViewToggle } from "@/components/display/view-toggle";
import { KanbanBoard, type KanbanColumn } from "@/components/kanban/kanban-board";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import type { BoardColumn, CampaignResultRow } from "@/lib/data/campaign-results";
import type { MatchStatus } from "@/lib/types";
import { formatNumber } from "@/lib/utils/format";
import { ExportDialog } from "./export-dialog";
import { changeResultStatus } from "./result-status-menu";
import { ResultCard } from "./result-card";

const TONE = { strong: "strong", possible: "possible", ncq: "ncq" } as const;
const isMatchStatus = (value: string): value is MatchStatus => value in MATCH_STATUSES;

type ResultsBoardProps = { campaignId: string; columns: BoardColumn[]; perColumn: number };

/** Strong / Possible / NCQ columns. Dragging a profile sets a manual status (for roles that manage campaigns). */
export function ResultsBoard({ campaignId, columns, perColumn }: ResultsBoardProps) {
  const canOverride = useCan("campaigns.manage");
  const canExport = useCan("results.export");
  const boardColumns: KanbanColumn<CampaignResultRow>[] = columns.map((column) => ({
    id: column.status,
    title: MATCH_STATUSES[column.status],
    tone: TONE[column.status],
    total: column.total,
    items: column.rows,
    hint:
      column.total > perColumn
        ? `Showing the top ${formatNumber(perColumn)} of ${formatNumber(column.total)}. Use the table to see all.`
        : undefined,
  }));

  const total = (status: MatchStatus) => columns.find((column) => column.status === status)?.total ?? 0;
  const counts = { strong: total("strong"), possible: total("possible"), ncq: total("ncq") };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-muted">
          {canOverride
            ? "Drag a profile to change its status for this campaign. Manual changes are kept when matching re-runs."
            : "Profiles by status for this campaign. Open one to see why it matched."}
        </p>
        <div className="flex items-center gap-2">
          <ViewToggle value="board" />
          {canExport ? <ExportDialog campaignId={campaignId} counts={counts} /> : null}
        </div>
      </div>
      <KanbanBoard
        label="Results by status"
        columns={boardColumns}
        getId={(row) => row.profileId}
        renderCard={(row) => <ResultCard row={row} campaignId={campaignId} />}
        readOnly={!canOverride}
        renderMenuItems={(row) => (
          <>
            <DropdownMenuItem asChild>
              <Link href={`/campaigns/${campaignId}/profiles/${row.profileId}`}>Open profile</Link>
            </DropdownMenuItem>
            {row.override && canOverride ? (
              <DropdownMenuItem onSelect={() => void changeResultStatus(campaignId, row, row.computedStatus)}>
                Reset to computed ({MATCH_STATUSES[row.computedStatus]})
              </DropdownMenuItem>
            ) : null}
          </>
        )}
        onMove={(row, _from, to) => (isMatchStatus(to) ? changeResultStatus(campaignId, row, to) : Promise.resolve(null))}
      />
    </div>
  );
}
