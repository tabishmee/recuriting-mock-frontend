import { describe, expect, it } from "vitest";
import { parseProfileQuery } from "./queries";

describe("parseProfileQuery", () => {
  it("reads columns, sort and advanced filters", () => {
    const query = parseProfileQuery({
      cols: "status,licenseType",
      sort: "name.desc",
      filters: JSON.stringify([{ key: "yearFounded", op: "between", values: ["2000", "2010"] }]),
    });
    expect(query.columns).toBe("status,licenseType");
    expect(query.sort).toEqual({ id: "name", desc: true });
    expect(query.advanced).toEqual([{ key: "yearFounded", op: "between", values: ["2000", "2010"] }]);
  });

  it("drops malformed columns and sorts instead of failing", () => {
    const query = parseProfileQuery({ cols: "status;drop table", sort: "na-me.asc", filters: "{oops" });
    expect(query.columns).toBeUndefined();
    expect(query.sort).toBeNull();
    expect(query.advanced).toEqual([]);
  });
});
