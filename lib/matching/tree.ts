import type { CriteriaGroup, CriteriaNode, CriteriaRule, Importance } from "@/lib/types";
import type { Outcome } from "./types";

/** All rules in the tree, depth first. */
export function flattenRules(node: CriteriaNode): CriteriaRule[] {
  return node.kind === "rule" ? [node] : node.children.flatMap(flattenRules);
}

/** Keeps only rules of one importance, dropping groups that end up empty. */
export function pruneByImportance(group: CriteriaGroup, importance: Importance): CriteriaGroup {
  const children = group.children.flatMap((child): CriteriaNode[] => {
    if (child.kind === "rule") return child.importance === importance ? [child] : [];
    const pruned = pruneByImportance(child, importance);
    return pruned.children.length ? [pruned] : [];
  });
  return { ...group, children };
}

/**
 * Three-valued AND/OR. AND fails on any fail, OR passes on any pass;
 * otherwise "missing" wins over the neutral result so data gaps surface.
 */
export function combineOutcomes(combinator: CriteriaGroup["combinator"], outcomes: Outcome[]): Outcome {
  if (outcomes.length === 0) return "pass";
  if (combinator === "and") {
    if (outcomes.includes("fail")) return "fail";
    return outcomes.includes("missing") ? "missing" : "pass";
  }
  if (outcomes.includes("pass")) return "pass";
  return outcomes.includes("missing") ? "missing" : "fail";
}

/** Resolves a node's outcome from precomputed rule outcomes. */
export function resolveNode(node: CriteriaNode, ruleOutcomes: Record<string, Outcome>): Outcome {
  if (node.kind === "rule") return ruleOutcomes[node.id] ?? "missing";
  return combineOutcomes(
    node.combinator,
    node.children.map((child) => resolveNode(child, ruleOutcomes)),
  );
}

