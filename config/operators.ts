/** Criteria operators, the value each one needs and which field types allow them. */

export const OPERATORS = {
  is: { label: "is", valueKind: "boolean" },
  is_any_of: { label: "is any of", valueKind: "list" },
  is_none_of: { label: "is none of", valueKind: "list" },
  contains_any_of: { label: "contains any of", valueKind: "list" },
  is_empty: { label: "is empty", valueKind: "none" },
  is_not_empty: { label: "is not empty", valueKind: "none" },
  gte: { label: "≥", valueKind: "number" },
  lte: { label: "≤", valueKind: "number" },
  before: { label: "before", valueKind: "date" },
  after: { label: "after", valueKind: "date" },
  matches: { label: "matches", valueKind: "none" },
  not_matches: { label: "does not match", valueKind: "none" },
} as const;

export type Operator = keyof typeof OPERATORS;
export type ValueKind = (typeof OPERATORS)[Operator]["valueKind"];

export const OPERATOR_KEYS = Object.keys(OPERATORS) as [Operator, ...Operator[]];

export const OPERATORS_BY_FIELD_TYPE = {
  text: ["contains_any_of", "is_empty", "is_not_empty"],
  enum: ["is_any_of", "is_none_of", "is_empty", "is_not_empty"],
  multi: ["is_any_of", "is_none_of", "is_empty", "is_not_empty"],
  number: ["gte", "lte", "is_empty", "is_not_empty"],
  date: ["before", "after", "is_empty", "is_not_empty"],
  boolean: ["is"],
} as const satisfies Record<string, readonly Operator[]>;

export const SEARCH_BOX_OPERATORS = ["matches", "not_matches"] as const satisfies readonly Operator[];
