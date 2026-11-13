import { campaignsApi } from "@/lib/api/campaigns";
import { syncApi } from "@/lib/api/sync";
import type { CampaignRun } from "@/lib/schemas/campaign-api";
import type { Run, SyncRun } from "@/lib/types";
import { live } from "./live";

/** What a matching run counted, beyond the shared run columns. */
export type MatchingRunStats = Pick<CampaignRun, "strong" | "possible" | "ncq" | "review" | "excluded" | "requiredPass" | "error">;

export type RunListItem = Omit<Run, "recordErrors"> & {
  campaignName: string | null;
  recordErrorCount: number;
  matching?: MatchingRunStats;
};

/** A run as the drawer shows it. */
export type RunDetail = Run & Partial<Pick<RunListItem, "campaignName" | "matching">>;

/** A matching run in the shared run shape: "updated" is the pool (Strong + Possible), "flagged" needs review. */
function fromMatching(run: CampaignRun): RunListItem {
  return {
    id: run.id,
    type: "matching",
    campaignId: run.campaignId,
    campaignName: run.campaignName,
    startedAt: run.startedAt,
    durationMs: run.durationMs,
    processed: run.processed,
    added: 0,
    updated: run.strong + run.possible,
    flagged: run.review,
    errors: run.status === "failed" ? 1 : 0,
    status: run.status,
    triggeredBy: run.triggeredBy,
    recordErrorCount: 0,
    matching: {
      strong: run.strong,
      possible: run.possible,
      ncq: run.ncq,
      review: run.review,
      excluded: run.excluded,
      requiredPass: run.requiredPass,
      error: run.error,
    },
  };
}

function fromSync(run: SyncRun): RunListItem {
  return {
    id: run.id,
    type: "sync",
    campaignId: null,
    campaignName: null,
    startedAt: run.startedAt,
    durationMs: run.durationMs ?? 0,
    processed: run.fetched,
    added: run.created,
    updated: run.updated,
    flagged: run.invalidValues,
    errors: run.status === "failed" ? 1 : 0,
    status: run.status === "failed" ? "failed" : "succeeded",
    triggeredBy: run.triggeredBy ?? run.trigger,
    recordErrorCount: 0,
  };
}

/** Finished real syncs (previews and the one in progress are left out), newest first. */
async function finishedSyncs(limit: number): Promise<RunListItem[]> {
  const { data } = await syncApi.runs({ page: 1, pageSize: limit, filters: { status: ["succeeded", "failed"], trigger: [], mode: ["sync"] } });
  return data.map(fromSync);
}

/** The latest sync and matching runs together, newest first. */
export async function getRecentRuns(limit: number): Promise<RunListItem[]> {
  const [syncs, matching] = await live(() => Promise.all([finishedSyncs(limit), campaignsApi.recentRuns(limit)]));
  return [...syncs, ...matching.map(fromMatching)].sort((a, b) => b.startedAt.localeCompare(a.startedAt)).slice(0, limit);
}

export async function getCampaignRuns(campaignId: string): Promise<RunListItem[]> {
  return (await live(() => campaignsApi.runs(campaignId))).map(fromMatching);
}

/** Oldest-first sync history for trend charts. */
export async function getSyncHistory(limit: number): Promise<RunListItem[]> {
  return (await live(() => finishedSyncs(limit))).reverse();
}

export async function getLatestSync(): Promise<RunListItem | null> {
  return (await live(() => finishedSyncs(1)))[0] ?? null;
}
