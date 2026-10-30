import { OPERATORS, OPERATORS_BY_FIELD_TYPE, SEARCH_BOX_OPERATORS, type Operator, type ValueKind } from "@/config/operators";
import type { CriteriaGroup, CriteriaNode, CriteriaRule, FieldDefinition, RuleSource, RuleValue } from "@/lib/types";

/** Pure, immutable helpers for editing a criteria tree. */

const newId = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;

export function emptyValue(kind: ValueKind): RuleValue {
  switch (kind) {
    case "list":
      return { kind: "list", values: [] };
    case "number":
      return { kind: "number", value: null };
    case "date":
      return { kind: "date", value: "" };
    case "boolean":
      return { kind: "boolean", value: true };
    case "none":
      return { kind: "none" };
  }
}

export function operatorsFor(source: RuleSource, fields: FieldDefinition[]): readonly Operator[] {
  if (source.type === "search_box") return SEARCH_BOX_OPERATORS;
  const field = fields.find((candidate) => candidate.key === source.fieldKey);
  return field ? OPERATORS_BY_FIELD_TYPE[field.type] : [];
}

export function createRule(): CriteriaRule {
  return {
    id: newId("r"),
    kind: "rule",
    source: { type: "field", fieldKey: "" },
    operator: "is_any_of",
    value: emptyValue("list"),
    importance: "required",
  };
}

export function createGroup(children: CriteriaNode[] = [createRule()]): CriteriaGroup {
  return { id: newId("g"), kind: "group", combinator: "and", children };
}

/** Switches a rule to a new field or search box, resetting operator and value to fit. */
export function withSource(rule: CriteriaRule, source: RuleSource, fields: FieldDefinition[]): CriteriaRule {
  const operator = operatorsFor(source, fields)[0] ?? "is_any_of";
  return { ...rule, source, operator, value: emptyValue(OPERATORS[operator].valueKind) };
}

/** Changes the operator, keeping the value when its shape still fits. */
export function withOperator(rule: CriteriaRule, operator: Operator): CriteriaRule {
  const kind = OPERATORS[operator].valueKind;
  return { ...rule, operator, value: rule.value.kind === kind ? rule.value : emptyValue(kind) };
}

export function mapNode(root: CriteriaGroup, id: string, update: (node: CriteriaNode) => CriteriaNode): CriteriaGroup {
  const visit = (node: CriteriaNode): CriteriaNode => {
    if (node.id === id) return update(node);
    return node.kind === "group" ? { ...node, children: node.children.map(visit) } : node;
  };
  const result = visit(root);
  return result.kind === "group" ? result : root;
}

export function removeNode(root: CriteriaGroup, id: string): CriteriaGroup {
  const visit = (group: CriteriaGroup): CriteriaGroup => ({
    ...group,
    children: group.children
      .filter((child) => child.id !== id)
      .map((child) => (child.kind === "group" ? visit(child) : child)),
  });
  return visit(root);
}

export function appendChild(root: CriteriaGroup, groupId: string, child: CriteriaNode): CriteriaGroup {
  return mapNode(root, groupId, (node) =>
    node.kind === "group" ? { ...node, children: [...node.children, child] } : node,
  );
}

/** Deep copy with fresh ids, so a duplicate or a loaded template never collides. */
export function cloneWithNewIds<T extends CriteriaNode>(node: T): T {
  if (node.kind === "rule") return { ...node, id: newId("r") };
  return { ...node, id: newId("g"), children: node.children.map(cloneWithNewIds) };
}

export function duplicateNode(root: CriteriaGroup, id: string): CriteriaGroup {
  const visit = (group: CriteriaGroup): CriteriaGroup => ({
    ...group,
    children: group.children.flatMap((child) => {
      const next = child.kind === "group" ? visit(child) : child;
      return child.id === id ? [next, cloneWithNewIds(child)] : [next];
    }),
  });
  return visit(root);
}
