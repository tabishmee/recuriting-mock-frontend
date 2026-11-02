import type { CriteriaGroup, Profile } from "@/lib/types";
import { hasUsableEmail } from "./field-value";
import { evaluateRule } from "./rules";
import { flattenRules, pruneByImportance, resolveNode } from "./tree";
import type { EvaluationContext, MatchSummary, Outcome, ProfileEvaluation } from "./types";

/**
 * The single source of truth for matching. The criteria-builder preview, the
 * campaign results and the exports all call this function.
 *
 * - Required logic: the tree pruned to Required rules, evaluated with
 *   three-valued AND/OR. Fail → Not Currently Qualified. Missing → Possible
 *   Match flagged for review.
 * - Preferred score: share of Preferred rules that pass. At or above the
 *   threshold → Strong Match, otherwise Possible Match. With
 *   `includeMissing`, a Preferred value that is blank in the data counts as
 *   met, so incomplete profiles can still reach Strong Match. Missing Required
 *   values are unaffected: they still mean Possible Match + review.
 * - A profile without a usable email is never contactable → NCQ.
 */
export function evaluateProfile(
  profile: Profile,
  criteria: CriteriaGroup,
  context: EvaluationContext,
): ProfileEvaluation {
  const outcomes: Record<string, Outcome> = {};
  for (const rule of flattenRules(criteria)) outcomes[rule.id] = evaluateRule(profile, rule, context);

  const requiredTree = pruneByImportance(criteria, "required");
  const requiredOutcome = resolveNode(requiredTree, outcomes);
  const requiredUnits = requiredTree.children.map((child) => resolveNode(child, outcomes));

  const preferredRules = flattenRules(criteria).filter((rule) => rule.importance === "preferred");
  const preferredPassed = preferredRules.filter((rule) => outcomes[rule.id] === "pass").length;
  const preferredAssumed = context.includeMissing
    ? preferredRules.filter((rule) => outcomes[rule.id] === "missing").length
    : 0;
  const preferredMet = preferredPassed + preferredAssumed;
  const preferredPct = preferredRules.length
    ? Math.round((preferredMet / preferredRules.length) * 100)
    : 100;

  const usableEmail = hasUsableEmail(profile);
  const base = {
    hasUsableEmail: usableEmail,
    requiredOutcome,
    requiredMet: requiredUnits.filter((outcome) => outcome === "pass").length,
    requiredTotal: requiredUnits.length,
    preferredMet,
    preferredAssumed,
    preferredTotal: preferredRules.length,
    preferredPct,
    outcomes,
  };

  if (!usableEmail || requiredOutcome === "fail") {
    return { ...base, status: "ncq", needsReview: false };
  }
  if (requiredOutcome === "missing") {
    return { ...base, status: "possible", needsReview: true };
  }
  const strong = preferredPct >= context.threshold;
  return { ...base, status: strong ? "strong" : "possible", needsReview: false };
}

/** Evaluates many profiles and counts the outcome buckets. */
export function summarizeEvaluations(evaluations: ProfileEvaluation[]): MatchSummary {
  const summary: MatchSummary = {
    total: evaluations.length,
    strong: 0,
    possible: 0,
    ncq: 0,
    review: 0,
    requiredPass: 0,
    excluded: 0,
  };
  for (const evaluation of evaluations) {
    summary[evaluation.status] += 1;
    if (evaluation.needsReview) summary.review += 1;
    if (evaluation.requiredOutcome === "pass") summary.requiredPass += 1;
  }
  return summary;
}
