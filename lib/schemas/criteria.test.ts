import { describe, expect, it } from "vitest";
import type { CriteriaGroup, CriteriaRule } from "@/lib/types";
import { collectCriteriaIssues } from "./criteria";

const rule = (id: string, fieldKey: string, values: string[]): CriteriaRule => ({
  id,
  kind: "rule",
  source: { type: "field", fieldKey },
  operator: "is_any_of",
  value: { kind: "list", values },
  importance: "required",
});

describe("collectCriteriaIssues", () => {
  it("maps each validation issue to the rule or group it belongs to", () => {
    const tree: CriteriaGroup = {
      id: "root",
      kind: "group",
      combinator: "and",
      children: [
        rule("r1", "", []),
        { id: "g1", kind: "group", combinator: "or", children: [rule("r2", "state", [])] },
        { id: "g2", kind: "group", combinator: "or", children: [] },
      ],
    };
    expect(Object.fromEntries(collectCriteriaIssues(tree))).toEqual({
      r1: "Choose a field or search box.",
      r2: "Enter a value.",
      g2: "Add at least one rule to this group.",
    });
  });

  it("rejects trees nested deeper than three levels", () => {
    const deep: CriteriaGroup = {
      id: "l1",
      kind: "group",
      combinator: "and",
      children: [{ id: "l2", kind: "group", combinator: "or", children: [{ id: "l3", kind: "group", combinator: "and", children: [{ id: "l4", kind: "group", combinator: "or", children: [rule("r", "state", ["TX"])] }] }] }],
    };
    expect(collectCriteriaIssues(deep).get("l1")).toMatch(/up to 3 levels/);
  });

  it("returns no issues for a complete tree", () => {
    const tree: CriteriaGroup = { id: "root", kind: "group", combinator: "and", children: [rule("r1", "state", ["TX"])] };
    expect(collectCriteriaIssues(tree).size).toBe(0);
  });
});
