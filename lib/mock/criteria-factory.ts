import type { CriteriaGroup, CriteriaNode, CriteriaRule, Importance, RuleValue } from "@/lib/types";
import type { Operator } from "@/config/operators";

/** Small builders that keep the seeded criteria readable. Ids are deterministic. */
export function createCriteriaFactory(prefix: string) {
  let counter = 0;
  const nextId = (kind: string) => `${prefix}-${kind}-${(counter += 1)}`;

  const field = (
    fieldKey: string,
    operator: Operator,
    value: RuleValue,
    importance: Importance = "required",
  ): CriteriaRule => ({
    id: nextId("r"),
    kind: "rule",
    source: { type: "field", fieldKey },
    operator,
    value,
    importance,
  });

  const box = (searchBoxId: string, importance: Importance = "required"): CriteriaRule => ({
    id: nextId("r"),
    kind: "rule",
    source: { type: "search_box", searchBoxId },
    operator: "matches",
    value: { kind: "none" },
    importance,
  });

  const group = (combinator: "and" | "or", children: CriteriaNode[]): CriteriaGroup => ({
    id: nextId("g"),
    kind: "group",
    combinator,
    children,
  });

  return { field, box, group };
}

export const list = (...values: string[]): RuleValue => ({ kind: "list", values });
export const yes: RuleValue = { kind: "boolean", value: true };
export const atLeast = (value: number): RuleValue => ({ kind: "number", value });
export const onDate = (value: string): RuleValue => ({ kind: "date", value });
export const none: RuleValue = { kind: "none" };
