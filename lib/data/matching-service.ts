import { evaluateProfile, summarizeEvaluations } from "@/lib/matching/evaluate";
import type { EvaluationContext, MatchSummary, ProfileEvaluation } from "@/lib/matching/types";
import type { MockDatabase } from "@/lib/mock/store";
import type { Campaign, CriteriaGroup, MatchStatus, Profile, ResultOverride } from "@/lib/types";
import { dataVersion } from "./db";

export type EvaluatedProfile = { profile: Profile; evaluation: ProfileEvaluation };

export type CampaignRef = { id: string; name: string };

/** An evaluated profile inside a campaign, after exclusions and any manual override are applied. */
export type CampaignEvaluation = EvaluatedProfile & {
  override: ResultOverride | null;
  /** Status from the rules and exclusions, before any manual override. */
  computedStatus: MatchStatus;
  /** Effective status: the override when present, otherwise the computed one. */
  status: MatchStatus;
  /** Review is only pending while nobody has overridden or excluded the profile. */
  needsReview: boolean;
  /** Other active campaigns already recruiting this profile; non-empty means excluded. */
  excludedBy: CampaignRef[];
};

/** Everything that decides how a campaign's profiles are matched. Saved campaigns and wizard drafts both fit. */
export type MatchingSettings = Pick<Campaign, "criteria" | "strongThreshold" | "includeMissingFields" | "excludeRecruited">;

type EvaluationOptions = { threshold?: number; includeMissing?: boolean };

export function campaignThreshold(db: MockDatabase, campaign: Pick<Campaign, "strongThreshold">): number {
  return campaign.strongThreshold ?? db.settings.strongMatchThreshold;
}

function evaluationContext(db: MockDatabase, threshold: number, includeMissing: boolean): EvaluationContext {
  return { searchBoxes: Object.fromEntries(db.searchBoxes.map((box) => [box.id, box])), threshold, includeMissing };
}

const cache = new WeakMap<CriteriaGroup, { version: number; key: string; results: EvaluatedProfile[] }>();

/**
 * Runs the shared `evaluateProfile` over every profile. Results are cached per
 * criteria tree and options until any write happens, so list pages stay cheap.
 */
export function evaluateAll(db: MockDatabase, criteria: CriteriaGroup, options: EvaluationOptions = {}): EvaluatedProfile[] {
  const threshold = options.threshold ?? db.settings.strongMatchThreshold;
  const includeMissing = options.includeMissing ?? false;
  const key = `${threshold}:${includeMissing}`;
  const cached = cache.get(criteria);
  if (cached && cached.version === dataVersion() && cached.key === key) return cached.results;
  const context = evaluationContext(db, threshold, includeMissing);
  const results = db.profiles.map((profile) => ({ profile, evaluation: evaluateProfile(profile, criteria, context) }));
  cache.set(criteria, { version: dataVersion(), key, results });
  return results;
}

/** Estimate for criteria alone: no exclusions or overrides. */
export function summarize(db: MockDatabase, criteria: CriteriaGroup, options?: EvaluationOptions): MatchSummary {
  return summarizeEvaluations(evaluateAll(db, criteria, options).map((result) => result.evaluation));
}

function evaluateRules(db: MockDatabase, settings: MatchingSettings): EvaluatedProfile[] {
  return evaluateAll(db, settings.criteria, {
    threshold: campaignThreshold(db, settings),
    includeMissing: settings.includeMissingFields,
  });
}

/**
 * Profile id → the other active campaigns that have it in their pool (Strong or
 * Possible, overrides included). Source campaigns are judged on their own rules
 * only, not their own exclusions, so campaigns can never exclude each other in a loop.
 */
function recruitedElsewhere(db: MockDatabase, settings: MatchingSettings, campaignId?: string): Map<string, CampaignRef[]> {
  const recruited = new Map<string, CampaignRef[]>();
  const { mode, campaignIds } = settings.excludeRecruited;
  if (mode === "off") return recruited;
  const sources = db.campaigns.filter(
    (other) =>
      other.id !== campaignId && other.status === "active" && (mode === "any_active" || campaignIds.includes(other.id)),
  );
  for (const source of sources) {
    const overrides = db.resultOverrides[source.id] ?? {};
    for (const { profile, evaluation } of evaluateRules(db, source)) {
      const status = overrides[profile.id]?.status ?? evaluation.status;
      if (status === "ncq") continue;
      const refs = recruited.get(profile.id) ?? [];
      refs.push({ id: source.id, name: source.name });
      recruited.set(profile.id, refs);
    }
  }
  return recruited;
}

/**
 * Every profile evaluated with a campaign's settings: its threshold, the
 * Include missing fields option, exclusions and the manual overrides passed in.
 * `campaignId` keeps a campaign from excluding against itself.
 */
export function evaluateMatching(
  db: MockDatabase,
  settings: MatchingSettings,
  options: { campaignId?: string; overrides?: Record<string, ResultOverride> } = {},
): CampaignEvaluation[] {
  const overrides = options.overrides ?? {};
  const recruited = recruitedElsewhere(db, settings, options.campaignId);
  return evaluateRules(db, settings).map((result) => {
    const override = overrides[result.profile.id] ?? null;
    const excludedBy = result.evaluation.status === "ncq" ? [] : (recruited.get(result.profile.id) ?? []);
    const computedStatus = excludedBy.length ? "ncq" : result.evaluation.status;
    return {
      ...result,
      override,
      computedStatus,
      excludedBy,
      status: override?.status ?? computedStatus,
      needsReview: result.evaluation.needsReview && !override && !excludedBy.length,
    };
  });
}

export function evaluateCampaign(db: MockDatabase, campaign: Campaign): CampaignEvaluation[] {
  return evaluateMatching(db, campaign, { campaignId: campaign.id, overrides: db.resultOverrides[campaign.id] });
}

export function summarizeMatching(rows: CampaignEvaluation[]): MatchSummary {
  const summary: MatchSummary = { total: 0, strong: 0, possible: 0, ncq: 0, review: 0, requiredPass: 0, excluded: 0 };
  for (const row of rows) {
    summary.total += 1;
    summary[row.status] += 1;
    if (row.needsReview) summary.review += 1;
    if (row.evaluation.requiredOutcome === "pass") summary.requiredPass += 1;
    if (row.excludedBy.length && !row.override) summary.excluded += 1;
  }
  return summary;
}

export function summarizeCampaign(db: MockDatabase, campaign: Campaign): MatchSummary {
  return summarizeMatching(evaluateCampaign(db, campaign));
}
