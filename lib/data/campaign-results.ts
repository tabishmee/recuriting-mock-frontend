import { campaignsApi, type MatchingInput } from "@/lib/api/campaigns";
import { buildDescribeContext, describeCriteriaText, type DescribeContext } from "@/lib/matching/describe";
import { flattenRules } from "@/lib/matching/tree";
import type { MatchSummary, Outcome } from "@/lib/matching/types";
import type { CampaignInsightsData, MatchRow } from "@/lib/schemas/campaign-api";
import type { Campaign, CriteriaGroup, Importance, MatchStatus, Page, SortParam } from "@/lib/types";
import { getCampaign } from "./campaigns";
import { live, orNull } from "./live";
import { listSearchBoxes } from "./search-boxes";
import { getFieldLibrary } from "./settings";

export type ResultTab = MatchStatus | "all" | "review";

export type CriterionCheck = { ruleId: string; label: string; importance: Importance; outcome: Outcome };

/** One profile in a campaign's results, with a readable line per criterion. */
export type CampaignResultRow = Omit<MatchRow, "outcomes"> & { checks: CriterionCheck[] };

export type ResultQuery = { tab: ResultTab; page: number; pageSize: number; sort: SortParam };

/** Labels come from the field library and search boxes, which the dashboard already has. */
async function describeContext(): Promise<DescribeContext> {
  const [fields, searchBoxes] = await Promise.all([getFieldLibrary(), listSearchBoxes()]);
  return buildDescribeContext(fields, searchBoxes);
}

function toRow({ outcomes, ...row }: MatchRow, criteria: CriteriaGroup, context: DescribeContext): CampaignResultRow {
  return {
    ...row,
    checks: flattenRules(criteria).map((rule) => ({
      ruleId: rule.id,
      label: describeCriteriaText({ ...rule, importance: "required" }, context),
      importance: rule.importance,
      outcome: outcomes[rule.id] ?? "missing",
    })),
  };
}

export async function getCampaignResults(
  campaignId: string,
  query: ResultQuery,
): Promise<(Page<CampaignResultRow> & { summary: MatchSummary }) | null> {
  const [campaign, results, context] = await Promise.all([
    getCampaign(campaignId),
    orNull(() => campaignsApi.results(campaignId, query)),
    describeContext(),
  ]);
  if (!campaign || !results) return null;
  return {
    rows: results.data.map((row) => toRow(row, campaign.criteria, context)),
    total: results.meta.total,
    page: results.meta.page,
    pageSize: results.meta.pageSize,
    summary: results.summary,
  };
}

export type RuleInsight = { ruleId: string; label: string; importance: Importance; pass: number; fail: number; missing: number };

/** Everything the Results tab charts: counts, funnel, states, per-criterion outcomes and data flags. */
export type CampaignInsights = Omit<CampaignInsightsData, "rules"> & {
  campaign: Campaign;
  rules: RuleInsight[];
  /** Counts recorded by the latest matching runs, oldest first. */
  trend: { at: string; strong: number; possible: number }[];
};

const TREND_RUNS = 12;

export async function getCampaignInsights(campaignId: string): Promise<CampaignInsights | null> {
  const [campaign, insights, runs, context] = await Promise.all([
    getCampaign(campaignId),
    orNull(() => campaignsApi.insights(campaignId)),
    orNull(() => campaignsApi.runs(campaignId)),
    describeContext(),
  ]);
  if (!campaign || !insights) return null;
  const trend = (runs ?? [])
    .filter((run) => run.status === "succeeded")
    .slice(0, TREND_RUNS)
    .reverse()
    .map((run) => ({ at: run.startedAt, strong: run.strong, possible: run.possible }));
  const counts = new Map(insights.rules.map((rule) => [rule.ruleId, rule]));
  const rules = flattenRules(campaign.criteria).map((rule) => ({
    ruleId: rule.id,
    label: describeCriteriaText({ ...rule, importance: "required" }, context),
    importance: rule.importance,
    pass: counts.get(rule.id)?.pass ?? 0,
    fail: counts.get(rule.id)?.fail ?? 0,
    missing: counts.get(rule.id)?.missing ?? 0,
  }));
  return { ...insights, campaign, rules, trend };
}

export type BoardColumn = { status: MatchStatus; total: number; rows: CampaignResultRow[] };

/** The first `perColumn` rows of each status, for the Kanban view. */
export async function getCampaignBoard(campaignId: string, perColumn: number): Promise<BoardColumn[] | null> {
  const [campaign, board, context] = await Promise.all([
    getCampaign(campaignId),
    orNull(() => campaignsApi.board(campaignId, perColumn)),
    describeContext(),
  ]);
  if (!campaign || !board) return null;
  return board.map((column) => ({ ...column, rows: column.rows.map((row) => toRow(row, campaign.criteria, context)) }));
}

/** Every row in a tab, for CSV/Excel export. */
export async function getCampaignExport(campaignId: string, tab: ResultTab): Promise<{ campaign: Campaign; rows: CampaignResultRow[] } | null> {
  const [exported, context] = await Promise.all([orNull(() => campaignsApi.export(campaignId, tab)), describeContext()]);
  if (!exported) return null;
  return { campaign: exported.campaign, rows: exported.rows.map((row) => toRow(row, exported.campaign.criteria, context)) };
}

export async function getCampaignSummary(campaignId: string): Promise<MatchSummary | null> {
  return orNull(() => campaignsApi.summary(campaignId));
}

export type EstimateInput = MatchingInput;

/** Live estimate while criteria are edited; the same matching path as results, without overrides. */
export async function estimateMatching(input: EstimateInput): Promise<MatchSummary> {
  return live(() => campaignsApi.estimate(input));
}
