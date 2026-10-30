import { createSeededFaker } from "@/lib/mock/seed";
import { recordErrorsFor } from "@/lib/mock/runs";
import { createMockId, type MockDatabase } from "@/lib/mock/store";
import type { Campaign, Page, Run, RunFilters, SortParam } from "@/lib/types";
import { now } from "@/lib/utils/clock";
import { compareBy, paginate, readDb, writeDb } from "./db";
import { summarizeCampaign } from "./matching-service";

export type RunQuery = { page: number; pageSize: number; filters: RunFilters; sort: SortParam };

export type RunListItem = Omit<Run, "recordErrors"> & {
  campaignName: string | null;
  recordErrorCount: number;
};

function toListItem(db: MockDatabase, run: Run): RunListItem {
  const { recordErrors, ...rest } = run;
  const campaign = run.campaignId ? db.campaigns.find((candidate) => candidate.id === run.campaignId) : null;
  return { ...rest, campaignName: campaign?.name ?? null, recordErrorCount: recordErrors.length };
}

const SORTABLE: Record<string, (run: RunListItem) => string | number> = {
  startedAt: (run) => run.startedAt,
  durationMs: (run) => run.durationMs,
  processed: (run) => run.processed,
  flagged: (run) => run.flagged,
  errors: (run) => run.errors,
};

export async function listRuns(query: RunQuery): Promise<Page<RunListItem>> {
  return readDb((db) => {
    const { type, status } = query.filters;
    const items = db.runs
      .filter((run) => (!type.length || type.includes(run.type)) && (!status.length || status.includes(run.status)))
      .map((run) => toListItem(db, run));
    const sorter = query.sort ? SORTABLE[query.sort.id] : undefined;
    if (sorter && query.sort) items.sort(compareBy(sorter, query.sort.desc));
    return paginate(items, query.page, query.pageSize);
  });
}

export async function getRun(id: string): Promise<Run | null> {
  return readDb((db) => db.runs.find((run) => run.id === id) ?? null);
}

export async function getRecentRuns(limit: number): Promise<RunListItem[]> {
  return readDb((db) => db.runs.slice(0, limit).map((run) => toListItem(db, run)));
}

export async function getCampaignRuns(campaignId: string): Promise<RunListItem[]> {
  return readDb((db) => db.runs.filter((run) => run.campaignId === campaignId).map((run) => toListItem(db, run)));
}

/** Oldest-first sync history for trend charts. */
export async function getSyncHistory(limit: number): Promise<RunListItem[]> {
  return readDb((db) =>
    db.runs
      .filter((run) => run.type === "sync")
      .slice(0, limit)
      .reverse()
      .map((run) => toListItem(db, run)),
  );
}

export async function getLatestSync(): Promise<Run | null> {
  return readDb((db) => db.runs.find((run) => run.type === "sync") ?? null);
}

/** Mocked "Run sync now": records a fresh sync with a handful of record errors. */
export async function triggerSync(triggeredBy: string): Promise<Run> {
  return writeDb((db) => {
    const faker = createSeededFaker(db.runs.length);
    const recordErrors = recordErrorsFor(db.profiles, faker, 6);
    const run: Run = {
      id: createMockId("run-sync"),
      type: "sync",
      campaignId: null,
      startedAt: now().toISOString(),
      durationMs: faker.number.int({ min: 120_000, max: 260_000 }),
      processed: db.profiles.length,
      added: faker.number.int({ min: 0, max: 6 }),
      updated: faker.number.int({ min: 40, max: 180 }),
      flagged: recordErrors.length,
      errors: recordErrors.filter((error) => error.severity === "error").length,
      status: recordErrors.some((error) => error.severity === "error") ? "partial" : "succeeded",
      triggeredBy,
      recordErrors,
    };
    db.runs = [run, ...db.runs];
    return run;
  });
}

/** Called inside a write when a campaign is (re-)matched. */
export function recordMatchingRun(db: MockDatabase, campaign: Campaign, triggeredBy: string) {
  const summary = summarizeCampaign(db, campaign);
  db.runs = [
    {
      id: createMockId("run-match"),
      type: "matching",
      campaignId: campaign.id,
      startedAt: now().toISOString(),
      durationMs: 3_200,
      processed: summary.total,
      added: 0,
      updated: summary.strong + summary.possible,
      flagged: summary.review,
      errors: 0,
      status: "succeeded",
      triggeredBy,
      recordErrors: [],
    },
    ...db.runs,
  ];
}
