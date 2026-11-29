import { describe, expect, it } from "vitest";
import { expiryHint, expiryOf, formatTin, groupCounties, insurancePolicies, ownersFirst, splitService, statusTone } from "./detail";

const today = "2026-11-28";

describe("expiry", () => {
  it("classifies dates against today", () => {
    expect(expiryOf("2026-11-27", today)).toEqual({ state: "expired", days: -1 });
    expect(expiryOf("2026-11-28", today)).toEqual({ state: "soon", days: 0 });
    expect(expiryOf("2026-12-28", today)).toEqual({ state: "soon", days: 30 });
    expect(expiryOf("2026-12-29", today)).toEqual({ state: "active", days: 31 });
    expect(expiryOf(null, today)).toEqual({ state: "none", days: null });
    expect(expiryOf("not a date", today).state).toBe("none");
  });

  it("describes expired and soon-to-expire dates only", () => {
    expect(expiryHint(expiryOf("2025-01-01", today))).toBe("Expired");
    expect(expiryHint(expiryOf("2026-11-28", today))).toBe("Expires today");
    expect(expiryHint(expiryOf("2026-11-29", today))).toBe("Expires in 1 day");
    expect(expiryHint(expiryOf("2026-12-10", today))).toBe("Expires in 12 days");
    expect(expiryHint(expiryOf("2028-01-01", today))).toBeNull();
  });
});

describe("statusTone", () => {
  it("maps Zoho statuses to badge tones", () => {
    expect(statusTone("Compliant")).toBe("strong");
    expect(statusTone("On File and Active")).toBe("strong");
    expect(statusTone("Meets Standards")).toBe("strong");
    expect(statusTone("Non Compliant")).toBe("danger");
    expect(statusTone("Non Compliant - New")).toBe("danger");
    expect(statusTone("Terminated")).toBe("danger");
    expect(statusTone("On File and Expired")).toBe("danger");
    expect(statusTone("On File and BG Check Issue")).toBe("danger");
    expect(statusTone("Review In Process")).toBe("possible");
    expect(statusTone("Pending Exam")).toBe("possible");
    expect(statusTone("Deactivated")).toBe("ncq");
    expect(statusTone("Not on File")).toBe("ncq");
    expect(statusTone("Supporting Compliance")).toBe("neutral");
    expect(statusTone(null)).toBe("neutral");
  });
});

describe("value helpers", () => {
  it("formats a 9-digit TIN", () => {
    expect(formatTin("262346163")).toBe("26-2346163");
    expect(formatTin("26-2346163")).toBe("26-2346163");
    expect(formatTin("12345")).toBe("12345");
    expect(formatTin(null)).toBeNull();
  });

  it("groups counties by state", () => {
    expect(groupCounties(["LA-Acadia", "TX-Harris", "LA-Allen", "Somewhere"])).toEqual([
      { state: "LA", counties: ["Acadia", "Allen"] },
      { state: "TX", counties: ["Harris"] },
      { state: "Other", counties: ["Somewhere"] },
    ]);
  });

  it("splits a service into its group and name", () => {
    expect(splitService("Contractor - Restoration - Fire")).toEqual({ group: "Contractor", name: "Restoration - Fire" });
    expect(splitService("Roofing")).toEqual({ group: "Other", name: "Roofing" });
  });

  it("builds insurance policies from field triples, skipping empty ones", () => {
    const policies = insurancePolicies(
      { glExpiresOn: "2026-12-01", glLimits: "1,000,000 - 2,000,000", glLimit: 1000000, alExpiresOn: null, alLimits: null, alLimit: null, cplExpiresOn: "2025-01-01" },
      today,
    );
    expect(policies.map((policy) => [policy.short, policy.expiry.state, policy.limit])).toEqual([
      ["GL", "soon", 1000000],
      ["CPL", "expired", null],
    ]);
  });

  it("puts owners first and keeps the rest in order", () => {
    const people = [{ role: "Sub", n: 1 }, { role: null, n: 2 }, { role: "Owner", n: 3 }, { role: "Employee", n: 4 }];
    expect(ownersFirst(people).map((person) => person.n)).toEqual([3, 1, 4, 2]);
  });
});
