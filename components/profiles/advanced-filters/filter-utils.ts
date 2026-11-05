import { DATA_ISSUES } from "@/config/constants";
import { EMPTY_FILTER_VALUE } from "@/lib/schemas/profile-api";
import type { AdvancedFilter, AdvancedFilterOp, ProfileColumn, ProfileColumnKind } from "@/lib/types";
import { formatDate } from "@/lib/utils/format";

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
};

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
    case "between":
      return filter.values.some(Boolean);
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

/** Short, human summary for a filter chip, e.g. "is Active, Pending +2". */
export function describeFilter(filter: AdvancedFilter): string {
  switch (filter.op) {
    case "in": {
      const labels = filter.values.map((value) => valueLabel(filter.key, value));
      return `is ${labels.slice(0, 2).join(", ")}${labels.length > 2 ? ` +${labels.length - 2}` : ""}`;
    }
    case "contains":
      return `contains “${filter.values[0]}”`;
    case "notContains":
      return `doesn't contain “${filter.values[0]}”`;
    case "between": {
      const [from, to] = filter.values;
      if (from && to) return `${formatDate(from)} – ${formatDate(to)}`;
      return from ? `on or after ${formatDate(from)}` : `on or before ${formatDate(to ?? null)}`;
    }
    case "empty":
      return "is empty";
    case "notEmpty":
      return "has a value";
  }
}
