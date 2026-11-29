import { describe, expect, it } from "vitest";
import { formatNumberValue, shortService, splitList } from "./profile-cell-values";

describe("profile cell values", () => {
  it("splits on semicolons only, keeping commas inside items", () => {
    expect(splitList("Water Mitigation, Abatement, and Remediation - Mold; Contractor - GC")).toEqual([
      "Water Mitigation, Abatement, and Remediation - Mold",
      "Contractor - GC",
    ]);
    expect(splitList(null)).toEqual([]);
  });

  it("shortens service names", () => {
    expect(shortService("Contractor - Single Trade - Roofing")).toBe("Roofing");
    expect(shortService("Contractor - GC")).toBe("GC");
  });

  it("formats numbers by what they mean", () => {
    expect(formatNumberValue("yearFounded", "2005")).toBe("2005");
    expect(formatNumberValue("bgcAdjudicationCode", "12345")).toBe("12345");
    expect(formatNumberValue("glLimit", "1000000")).toBe("$1,000,000");
    expect(formatNumberValue("licenseCount", "12000")).toBe("12,000");
    expect(formatNumberValue("licenseCount", "")).toBeNull();
    expect(formatNumberValue("licenseCount", "n/a")).toBe("n/a");
  });
});
