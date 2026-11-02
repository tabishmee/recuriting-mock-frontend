import { buildDescribeContext, describeCriteriaText, type DescribeContext } from "@/lib/matching/describe";
import { flattenRules } from "@/lib/matching/tree";
import type { MatchSummary, Outcome } from "@/lib/matching/types";
import type { MockDatabase } from "@/lib/mock/store";
import type {
  Campaign,
  CriteriaGroup,
  DataIssue,
  Importance,
  MatchStatus,
  Page,
  ResultOverride,
  SortParam,
} from "@/lib/types";
import { compareBy, paginate, readDb } from "./db";
import {
  evaluateCampaign,
  evaluateMatching,
  summarizeCampaign,
  summarizeMatching,
  type CampaignEvaluation,
  type CampaignRef,
  type MatchingSettings,
} from "./matching-service";

export type ResultTab = MatchStatus | "all" | "review";

export type CriterionCheck = { ruleId: string; label: string; importance: Importance; outcome: Outcome };

export type CampaignResultRow = {
  profileId: string;
  company: string;
  state: string | null;
  email: string | null;
  hasUsableEmail: boolean;
  /** Effective status (override wins over computed). */
  status: MatchStatus;
  computedStatus: MatchStatus;
  override: ResultOverride | null;
  needsReview: boolean;
  /** Other active campaigns already recruiting this profile; non-empty means excluded here. */
  excludedBy: CampaignRef[];
  requiredMet: number;
  requiredTotal: number;
  preferredPct: number;
  preferredTotal: number;
  /** Preferred criteria counted as met because the value is missing (Include missing fields). */
  preferredAssumed: number;
  flags: DataIssue[];
  checks: CriterionCheck[];
};

export type ResultQuery = { tab: ResultTab; page: number; pageSize: number; sort: SortParam };

const STATUS_ORDER: Record<MatchStatus, number> = { strong: 0, possible: 1, ncq: 2 };

const SORTABLE: Record<string, (row: CampaignEvaluation) => string | number | null> = {
  company: (row) => row.profile.legalCompanyName,
  state: (row) => row.profile.state,
  status: (row) => STATUS_ORDER[row.status],
  requiredMet: (row) => row.evaluation.requiredMet,
  preferredPct: (row) => row.evaluation.preferredPct,
};

const describeContext = (db: MockDatabase) => buildDescribeContext(db.fields, db.searchBoxes);

function inTab(row: CampaignEvaluation, tab: ResultTab): boolean {
  if (tab === "all") return true;
  if (tab === "review") return row.needsReview;
  return row.status === tab;
}

function sortRows(rows: CampaignEvaluation[], sort: SortParam): CampaignEvaluation[] {
  const sorter = sort ? SORTABLE[sort.id] : undefined;
  if (sorter && sort) return rows.sort(compareBy(sorter, sort.desc));
  return rows.sort(
    (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || b.evaluation.preferredPct - a.evaluation.preferredPct,
  );
}

function toRow(result: CampaignEvaluation, criteria: CriteriaGroup, context: DescribeContext): CampaignResultRow {
  const { profile, evaluation } = result;
  return {
    profileId: profile.id,
    company: profile.legalCompanyName,
    state: profile.state,
    email: profile.credentialingEmail,
    hasUsableEmail: evaluation.hasUsableEmail,
    status: result.status,
    computedStatus: result.computedStatus,
    override: result.override,
    needsReview: result.needsReview,
    excludedBy: result.excludedBy,
    requiredMet: evaluation.requiredMet,
    requiredTotal: evaluation.requiredTotal,
    preferredPct: evaluation.preferredPct,
    preferredTotal: evaluation.preferredTotal,
    preferredAssumed: evaluation.preferredAssumed,
    flags: profile.dataIssues,
    checks: flattenRules(criteria).map((rule) => ({
      ruleId: rule.id,
      label: describeCriteriaText({ ...rule, importance: "required" }, context),
      importance: rule.importance,
      outcome: evaluation.outcomes[rule.id] ?? "missing",
    })),
  };
}

function selectRows(db: MockDatabase, campaign: Campaign, tab: ResultTab, sort: SortParam) {
  return sortRows(evaluateCampaign(db, campaign).filter((row) => inTab(row, tab)), sort);
}

const findCampaign = (db: MockDatabase, id: string) => db.campaigns.find((candidate) => candidate.id === id);

export async function getCampaignResults(
  campaignId: string,
  query: ResultQuery,
): Promise<(Page<CampaignResultRow> & { summary: MatchSummary }) | null> {
  return readDb((db) => {
    const campaign = findCampaign(db, campaignId);
    if (!campaign) return null;
    const context = describeContext(db);
    const page = paginate(selectRows(db, campaign, query.tab, query.sort), query.page, query.pageSize);
    return {
      ...page,
      rows: page.rows.map((row) => toRow(row, campaign.criteria, context)),
      summary: summarizeCampaign(db, campaign),
    };
  });
}

export type BoardColumn = { status: MatchStatus; total: number; rows: CampaignResultRow[] };

/** The first `perColumn` rows of each status, for the Kanban view. */
export async function getCampaignBoard(campaignId: string, perColumn: number): Promise<BoardColumn[] | null> {
  return readDb((db) => {
    const campaign = findCampaign(db, campaignId);
    if (!campaign) return null;
    const context = describeContext(db);
    return (["strong", "possible", "ncq"] as const).map((status) => {
      const rows = selectRows(db, campaign, status, null);
      return { status, total: rows.length, rows: rows.slice(0, perColumn).map((row) => toRow(row, campaign.criteria, context)) };
    });
  });
}

/** Every row in a tab, for CSV/Excel export. */
export async function getCampaignExport(campaignId: string, tab: ResultTab) {
  return readDb((db) => {
    const campaign = findCampaign(db, campaignId);
    if (!campaign) return null;
    const context = describeContext(db);
    const rows = selectRows(db, campaign, tab, null).map((row) => toRow(row, campaign.criteria, context));
    return { campaign, rows };
  });
}

export async function getCampaignSummary(campaignId: string): Promise<MatchSummary | null> {
  return readDb((db) => {
    const campaign = findCampaign(db, campaignId);
    return campaign ? summarizeCampaign(db, campaign) : null;
  });
}

export type EstimateInput = MatchingSettings & {
  /** The campaign being edited, so it never excludes against itself. */
  campaignId?: string;
};

/** Live estimate while criteria are edited; the same evaluate path as results, without overrides. */
export async function estimateMatching({ campaignId, ...settings }: EstimateInput): Promise<MatchSummary> {
  return readDb((db) => summarizeMatching(evaluateMatching(db, settings, { campaignId })));
}
