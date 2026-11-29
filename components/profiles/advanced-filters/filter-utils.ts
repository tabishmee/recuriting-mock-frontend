import { DATA_ISSUES } from "@/config/constants";
import { EMPTY_FILTER_VALUE } from "@/lib/schemas/profile-api";
import type { AdvancedFilter, AdvancedFilterOp, ProfileColumn, ProfileColumnKind } from "@/lib/types";
import { formatDate } from "@/lib/utils/format";
import { formatNumberValue } from "../profile-cell-values";

export const OPS_BY_KIND: Record<ProfileColumnKind, readonly { value: AdvancedFilterOp; label: string }[]> = {
  facet: [
    { value: "in", label: "Is any of" },
    { value: "empty", label: "Is empty" },
    { value: "notEmpty", label: "Has a value" },
  ],
  text: [
    { value: "contains", label: "Contains" },
    { value: "notContains", label: "Doesn't contain" },
    { value: "empty", label: "Is empty" },
    { value: "notEmpty", label: "Has a value" },
  ],
  date: [
    { value: "between", label: "Between" },
    { value: "empty", label: "Is empty" },
    { value: "notEmpty", label: "Has a value" },
  ],
  number: [
    { value: "between", label: "Between" },
    { value: "empty", label: "Is empty" },
    { value: "notEmpty", label: "Has a value" },
  ],
};

/** A range bound the API accepts: YYYY-MM-DD or a plain number. */
const RANGE_BOUND = /^(\d{4}-\d{2}-\d{2}|-?\d+(\.\d+)?)$/;

export const newFilter = (column: ProfileColumn): AdvancedFilter => ({
  key: column.key,
  op: OPS_BY_KIND[column.kind][0]!.value,
  values: [],
});

/** A filter counts once it would actually narrow the results. */
export function isComplete(filter: AdvancedFilter): boolean {
  switch (filter.op) {
    case "in":
      return filter.values.length > 0;
    case "contains":
    case "notContains":
      return Boolean(filter.values[0]?.trim());
    case "between": {
      const bounds = filter.values.map((value) => value.trim()).filter(Boolean);
      return bounds.length > 0 && bounds.every((value) => RANGE_BOUND.test(value));
    }
    case "empty":
    case "notEmpty":
      return true;
  }
}

export function valueLabel(key: string, value: string): string {
  if (value === EMPTY_FILTER_VALUE) return "(Empty)";
  if (key === "dataIssues") return DATA_ISSUES[value as keyof typeof DATA_ISSUES] ?? value;
  return value;
}

/** "2000–2010", "≥ 5", "≤ 10" for numbers; "Jan 1, 2026 – Feb 1, 2026", "on or after …" for dates. */
function describeRange(filter: AdvancedFilter, kind: ProfileColumnKind): string {
  const [from = "", to = ""] = filter.values.map((value) => value.trim());
  if (kind === "number") {
    const format = (value: string) => formatNumberValue(filter.key, value) ?? value;
    if (from && to) return `${format(from)}–${format(to)}`;
    return from ? `≥ ${format(from)}` : `≤ ${format(to)}`;
  }
  if (from && to) return `${formatDate(from)} – ${formatDate(to)}`;
  return from ? `on or after ${formatDate(from)}` : `on or before ${formatDate(to)}`;
}

/** Short, human summary for a filter chip, e.g. "is Active, Pending +2". */
export function describeFilter(filter: AdvancedFilter, kind: ProfileColumnKind = "text"): string {
  switch (filter.op) {
    case "in": {
      const labels = filter.values.map((value) => valueLabel(filter.key, value));
      return `is ${labels.slice(0, 2).join(", ")}${labels.length > 2 ? ` +${labels.length - 2}` : ""}`;
    }
    case "contains":
      return `contains “${filter.values[0]}”`;
    case "notContains":
      return `doesn't contain “${filter.values[0]}”`;
    case "between":
      return describeRange(filter, kind);
    case "empty":
      return "is empty";
    case "notEmpty":
      return "has a value";
  }
}
