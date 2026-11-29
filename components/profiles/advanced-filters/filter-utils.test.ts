import { describe, expect, it } from "vitest";
import { EMPTY_FILTER_VALUE } from "@/lib/schemas/profile-api";
import type { ProfileColumn } from "@/lib/types";
import { describeFilter, isComplete, newFilter, OPS_BY_KIND, valueLabel } from "./filter-utils";

const column = (key: string, kind: ProfileColumn["kind"]): ProfileColumn => ({ key, label: key, section: "Company", kind, sortable: true, filterable: true });

describe("advanced filter helpers", () => {
  it("starts number filters as a range", () => {
    expect(OPS_BY_KIND.number.map((op) => op.value)).toEqual(["between", "empty", "notEmpty"]);
    expect(newFilter(column("yearFounded", "number"))).toEqual({ key: "yearFounded", op: "between", values: [] });
  });

  it("only counts ranges with valid bounds", () => {
    expect(isComplete({ key: "yearFounded", op: "between", values: ["2000", ""] })).toBe(true);
    expect(isComplete({ key: "yearFounded", op: "between", values: ["", ""] })).toBe(false);
    expect(isComplete({ key: "yearFounded", op: "between", values: ["20x0", ""] })).toBe(false);
    expect(isComplete({ key: "glExpiresOn", op: "between", values: ["2026-01-01", "2026-12-31"] })).toBe(true);
  });

  it("describes number ranges", () => {
    expect(describeFilter({ key: "yearFounded", op: "between", values: ["2000", "2010"] }, "number")).toBe("2000–2010");
    expect(describeFilter({ key: "licenseCount", op: "between", values: ["5", ""] }, "number")).toBe("≥ 5");
    expect(describeFilter({ key: "licenseCount", op: "between", values: ["", "10"] }, "number")).toBe("≤ 10");
    expect(describeFilter({ key: "glLimit", op: "between", values: ["1000000", ""] }, "number")).toBe("≥ $1,000,000");
  });

  it("describes date ranges and value lists", () => {
    expect(describeFilter({ key: "glExpiresOn", op: "between", values: ["2026-01-01", ""] }, "date")).toBe("on or after Jan 1, 2026");
    expect(describeFilter({ key: "dataIssues", op: "in", values: ["flagged_values", EMPTY_FILTER_VALUE, "a", "b"] }, "facet")).toBe(
      "is Flagged values, (Empty) +2",
    );
    expect(valueLabel("multiLocation", "Yes")).toBe("Yes");
  });
});
