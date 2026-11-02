import { OPERATORS } from "@/config/operators";
import { SEARCHABLE_FIELDS } from "@/lib/schemas/search-box";
import type { CriteriaNode, CriteriaRule, FieldDefinition, SearchBox } from "@/lib/types";

export type SentenceSegment = {
  text: string;
  kind: "subject" | "operator" | "value" | "combinator" | "paren" | "meta";
};

export type DescribeContext = {
  fieldLabel: (key: string) => string;
  searchBoxes: Record<string, SearchBox>;
};

export function buildDescribeContext(fields: FieldDefinition[], searchBoxes: SearchBox[]): DescribeContext {
  const labels = new Map(fields.map((field) => [field.key, field.label]));
  return {
    fieldLabel: (key) => labels.get(key) ?? key,
    searchBoxes: Object.fromEntries(searchBoxes.map((box) => [box.id, box])),
  };
}

function joinList(values: string[], conjunction: "or" | "and" = "or"): string {
  if (values.length <= 1) return values.join("");
  return `${values.slice(0, -1).join(", ")} ${conjunction} ${values.at(-1)}`;
}

function describeValue(rule: CriteriaRule): string | null {
  const { value } = rule;
  switch (value.kind) {
    case "list":
      return value.values.length ? value.values.join(", ") : "…";
    case "number":
      return value.value === null ? "…" : value.value.toLocaleString("en-US");
    case "date":
      return value.value || "…";
    case "boolean":
      return value.value ? "Yes" : "No";
    case "none":
      return null;
  }
}

/** What a rule checks: the field label or the search box name. */
export function ruleSubject(rule: CriteriaRule, context: DescribeContext): string {
  if (rule.source.type === "search_box") return context.searchBoxes[rule.source.searchBoxId]?.name ?? "Search box";
  return rule.source.fieldKey ? context.fieldLabel(rule.source.fieldKey) : "Field";
}

function describeRule(rule: CriteriaRule, context: DescribeContext): SentenceSegment[] {
  const segments: SentenceSegment[] = [];
  if (rule.source.type === "search_box") {
    const box = context.searchBoxes[rule.source.searchBoxId];
    const fields = box ? box.fields.map((field) => SEARCHABLE_FIELDS[field]) : [];
    segments.push(
      { text: ruleSubject(rule, context), kind: "subject" },
      { text: rule.operator === "not_matches" ? "not in" : "in", kind: "operator" },
      { text: fields.length ? joinList(fields) : "…", kind: "value" },
    );
  } else {
    segments.push(
      { text: ruleSubject(rule, context), kind: "subject" },
      { text: OPERATORS[rule.operator].label, kind: "operator" },
    );
    const value = describeValue(rule);
    if (value) segments.push({ text: value, kind: "value" });
  }
  if (rule.importance === "preferred") segments.push({ text: "(preferred)", kind: "meta" });
  return segments;
}

function describeNode(node: CriteriaNode, context: DescribeContext, nested: boolean): SentenceSegment[] {
  if (node.kind === "rule") return describeRule(node, context);
  if (node.children.length === 0) return [{ text: "(empty group)", kind: "meta" }];

  const combinator: SentenceSegment = { text: node.combinator.toUpperCase(), kind: "combinator" };
  const body = node.children.flatMap((child, index) => [
    ...(index > 0 ? [combinator] : []),
    ...describeNode(child, context, true),
  ]);
  const needsParens = nested && node.children.length > 1;
  return needsParens
    ? [{ text: "(", kind: "paren" }, ...body, { text: ")", kind: "paren" }]
    : body;
}

/** Plain-English rendering of the criteria, as styled segments. */
export function describeCriteria(root: CriteriaNode, context: DescribeContext): SentenceSegment[] {
  return describeNode(root, context, false);
}

/** Plain-English rendering of the criteria as one string. */
export function describeCriteriaText(root: CriteriaNode, context: DescribeContext): string {
  return describeCriteria(root, context)
    .map((segment) => segment.text)
    .join(" ")
    .replace(/\( /g, "(")
    .replace(/ \)/g, ")");
}
