import { z } from "zod";
import { MAX_CRITERIA_DEPTH } from "@/config/constants";
import { OPERATOR_KEYS, OPERATORS } from "@/config/operators";

export const importanceSchema = z.enum(["required", "preferred"]);
export const combinatorSchema = z.enum(["and", "or"]);

export const ruleValueSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("list"), values: z.array(z.string()) }),
  z.object({ kind: z.literal("number"), value: z.number().nullable() }),
  z.object({ kind: z.literal("date"), value: z.string() }),
  z.object({ kind: z.literal("boolean"), value: z.boolean() }),
  z.object({ kind: z.literal("none") }),
]);

export const ruleSourceSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("field"), fieldKey: z.string() }),
  z.object({ type: z.literal("search_box"), searchBoxId: z.string() }),
]);

export const criteriaRuleSchema = z
  .object({
    id: z.string(),
    kind: z.literal("rule"),
    source: ruleSourceSchema,
    operator: z.enum(OPERATOR_KEYS),
    value: ruleValueSchema,
    importance: importanceSchema,
  })
  .superRefine((rule, ctx) => {
    const sourceKey = rule.source.type === "field" ? rule.source.fieldKey : rule.source.searchBoxId;
    if (!sourceKey) {
      ctx.addIssue({ code: "custom", path: ["source"], message: "Choose a field or search box." });
      return;
    }
    if (OPERATORS[rule.operator].valueKind !== rule.value.kind) {
      ctx.addIssue({ code: "custom", path: ["value"], message: "Value doesn't fit the operator." });
      return;
    }
    const value = rule.value;
    const missing =
      (value.kind === "list" && value.values.length === 0) ||
      (value.kind === "number" && (value.value === null || !Number.isFinite(value.value))) ||
      (value.kind === "date" && !value.value);
    if (missing) ctx.addIssue({ code: "custom", path: ["value"], message: "Enter a value." });
  });

export type CriteriaRule = z.infer<typeof criteriaRuleSchema>;
export type CriteriaGroup = {
  id: string;
  kind: "group";
  combinator: z.infer<typeof combinatorSchema>;
  children: CriteriaNode[];
};
export type CriteriaNode = CriteriaRule | CriteriaGroup;

export const criteriaGroupSchema: z.ZodType<CriteriaGroup, CriteriaGroup> = z.object({
  id: z.string(),
  kind: z.literal("group"),
  combinator: combinatorSchema,
  get children() {
    return z
      .array(z.union([criteriaRuleSchema, criteriaGroupSchema]))
      .min(1, "Add at least one rule to this group.");
  },
});

function depthOf(group: CriteriaGroup): number {
  const childDepths = group.children.map((child) => (child.kind === "group" ? depthOf(child) : 0));
  return 1 + Math.max(0, ...childDepths);
}

/** The full criteria tree of a campaign: a root group, nested up to 3 levels. */
export const criteriaSchema = criteriaGroupSchema.superRefine((root, ctx) => {
  if (depthOf(root) > MAX_CRITERIA_DEPTH) {
    ctx.addIssue({ code: "custom", message: `Groups can be nested up to ${MAX_CRITERIA_DEPTH} levels.` });
  }
});

export const criteriaTemplateSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(3, "Give the template a name of at least 3 characters.").max(80),
  criteria: criteriaSchema,
  createdAt: z.string(),
});

export const saveCriteriaTemplateSchema = criteriaTemplateSchema.pick({ name: true, criteria: true });

/**
 * Validates a tree and maps each issue back to the node it belongs to, so the
 * builder can show errors inline next to the rule or group.
 */
export function collectCriteriaIssues(root: CriteriaGroup): Map<string, string> {
  const issues = new Map<string, string>();
  const result = criteriaSchema.safeParse(root);
  if (result.success) return issues;

  for (const issue of result.error.issues) {
    let node: CriteriaNode = root;
    for (let index = 0; index < issue.path.length; index += 1) {
      const segment = issue.path[index];
      const next = issue.path[index + 1];
      if (segment === "children" && node.kind === "group" && typeof next === "number" && node.children[next]) {
        node = node.children[next];
        index += 1;
      }
    }
    if (!issues.has(node.id)) issues.set(node.id, issue.message);
  }
  return issues;
}
