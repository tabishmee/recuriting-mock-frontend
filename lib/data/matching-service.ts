import { evaluateProfile, summarizeEvaluations } from "@/lib/matching/evaluate";
import type { EvaluationContext, MatchSummary, ProfileEvaluation } from "@/lib/matching/types";
import type { MockDatabase } from "@/lib/mock/store";
import type { Campaign, CriteriaGroup, MatchStatus, Profile, ResultOverride } from "@/lib/types";
import { dataVersion } from "./db";

export type EvaluatedProfile = { profile: Profile; evaluation: ProfileEvaluation };

/** An evaluated profile inside a campaign, after any manual override is applied. */
export type CampaignEvaluation = EvaluatedProfile & {
  override: ResultOverride | null;
  /** Effective status: the override when present, otherwise the computed one. */
  status: MatchStatus;
  /** Review is only pending while nobody has overridden the status. */
  needsReview: boolean;
};

export function campaignThreshold(db: MockDatabase, campaign: Pick<Campaign, "strongThreshold">): number {
  return campaign.strongThreshold ?? db.settings.strongMatchThreshold;
}

function evaluationContext(db: MockDatabase, threshold: number): EvaluationContext {
  return { searchBoxes: Object.fromEntries(db.searchBoxes.map((box) => [box.id, box])), threshold };
}

const cache = new WeakMap<CriteriaGroup, { version: number; threshold: number; results: EvaluatedProfile[] }>();

/**
 * Runs the shared `evaluateProfile` over every profile. Results are cached per
 * criteria tree and threshold until any write happens, so list pages stay cheap.
 */
export function evaluateAll(db: MockDatabase, criteria: CriteriaGroup, threshold?: number): EvaluatedProfile[] {
  const effectiveThreshold = threshold ?? db.settings.strongMatchThreshold;
  const cached = cache.get(criteria);
  if (cached && cached.version === dataVersion() && cached.threshold === effectiveThreshold) return cached.results;

  const context = evaluationContext(db, effectiveThreshold);
  const results = db.profiles.map((profile) => ({ profile, evaluation: evaluateProfile(profile, criteria, context) }));
  cache.set(criteria, { version: dataVersion(), threshold: effectiveThreshold, results });
  return results;
}

/** Estimate for criteria being edited: no overrides, optional custom threshold. */
export function summarize(db: MockDatabase, criteria: CriteriaGroup, threshold?: number): MatchSummary {
  return summarizeEvaluations(evaluateAll(db, criteria, threshold).map((result) => result.evaluation));
}

/** Every profile evaluated against a campaign, with the campaign's threshold and overrides applied. */
export function evaluateCampaign(db: MockDatabase, campaign: Campaign): CampaignEvaluation[] {
  const overrides = db.resultOverrides[campaign.id] ?? {};
  return evaluateAll(db, campaign.criteria, campaignThreshold(db, campaign)).map((result) => {
    const override = overrides[result.profile.id] ?? null;
    return {
      ...result,
      override,
      status: override?.status ?? result.evaluation.status,
      needsReview: result.evaluation.needsReview && !override,
    };
  });
}

export function summarizeCampaign(db: MockDatabase, campaign: Campaign): MatchSummary {
  const summary: MatchSummary = { total: 0, strong: 0, possible: 0, ncq: 0, review: 0, requiredPass: 0 };
  for (const row of evaluateCampaign(db, campaign)) {
    summary.total += 1;
    summary[row.status] += 1;
    if (row.needsReview) summary.review += 1;
    if (row.evaluation.requiredOutcome === "pass") summary.requiredPass += 1;
  }
  return summary;
}
