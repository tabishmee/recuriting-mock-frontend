import { describe, expect, it } from "vitest";
import type { CriteriaGroup, CriteriaRule, Profile, SearchBox } from "@/lib/types";
import { describeCriteriaText } from "./describe";
import { evaluateProfile, summarizeEvaluations } from "./evaluate";
import type { EvaluationContext } from "./types";

function makeProfile(overrides: Partial<Profile> = {}): Profile {
  return {
    id: "p-1",
    profileName: "Hart Roofing",
    profileStatus: "Active",
    dba: null,
    legalCompanyName: "Hart Roofing LLC",
    address: "1 Main St",
    city: "Austin",
    state: "TX",
    zip: "73301",
    stateByZip: "TX",
    countyByZip: "Travis",
    country: "US",
    initialClient: "CORE",
    activeClients: ["CORE"],
    backgroundCheckLevel: "Level 2",
    numberOfEmployees: 12,
    yearFounded: 2010,
    servicesPerformed: ["Roofing"],
    mscStrings: ["Residential Roofing - Shingle"],
    servicesGC: false,
    servicesWaterMitigation: false,
    servicesRoofing: true,
    servicesBoardupTarping: false,
    servicesContents: false,
    servicesFireSmoke: false,
    servicesMold: false,
    servicesPlumbing: false,
    servicesTreeRemoval: false,
    xactimateAddress: null,
    symbilityId: null,
    micaId: null,
    usesMica: null,
    pocName: "Dana Hart",
    businessPhone: "555-0100",
    credentialingEmail: "dana@hartroofing.com",
    website: null,
    uniqueId: "U-1",
    masterElite: true,
    uniqueIdOwensCorning: null,
    platinumPreferred: false,
    clientCompliance: { CORE: "Compliant" },
    uniqueIdContractorConnection: null,
    clientInsuranceStatus: "Verified",
    alPolicyLimits: null,
    cplExpDate: "2027-03-01",
    glPolicyLimits: 1_000_000,
    ulPolicyLimits: null,
    wcElPolicyLimits: null,
    profileGroup: "Residential",
    dataIssues: [],
    lastSyncedAt: "2026-10-28T06:00:00.000Z",
    ...overrides,
  };
}

let ruleCounter = 0;
function rule(partial: Omit<CriteriaRule, "id" | "kind">): CriteriaRule {
  ruleCounter += 1;
  return { id: `r-${ruleCounter}`, kind: "rule", ...partial };
}
const group = (combinator: "and" | "or", children: CriteriaGroup["children"]): CriteriaGroup => ({
  id: `g-${combinator}-${children.length}`,
  kind: "group",
  combinator,
  children,
});

const roofingBox: SearchBox = {
  id: "sb-roofing",
  name: "Roofing",
  description: "",
  terms: ["roofing", "roofer"],
  fields: ["servicesPerformed", "legalCompanyName"],
  updatedAt: "2026-10-01T00:00:00.000Z",
};
const context: EvaluationContext = { searchBoxes: { [roofingBox.id]: roofingBox }, threshold: 70, includeMissing: false };

const stateInTexas = rule({
  source: { type: "field", fieldKey: "state" },
  operator: "is_any_of",
  value: { kind: "list", values: ["TX", "OK"] },
  importance: "required",
});
const roofingSearch = rule({
  source: { type: "search_box", searchBoxId: roofingBox.id },
  operator: "matches",
  value: { kind: "none" },
  importance: "required",
});
const masterElite = rule({
  source: { type: "field", fieldKey: "masterElite" },
  operator: "is",
  value: { kind: "boolean", value: true },
  importance: "preferred",
});
const tenYears = rule({
  source: { type: "field", fieldKey: "yearsInBusiness" },
  operator: "gte",
  value: { kind: "number", value: 10 },
  importance: "preferred",
});
const criteria = group("and", [roofingSearch, stateInTexas, masterElite, tenYears]);

describe("evaluateProfile", () => {
  it("is a Strong Match when all Required pass and Preferred meets the threshold", () => {
    const result = evaluateProfile(makeProfile(), criteria, context);
    expect(result.status).toBe("strong");
    expect(result.requiredMet).toBe(2);
    expect(result.requiredTotal).toBe(2);
    expect(result.preferredPct).toBe(100);
  });

  it("is a Possible Match when Preferred falls below the threshold", () => {
    const result = evaluateProfile(makeProfile({ masterElite: false }), criteria, context);
    expect(result.status).toBe("possible");
    expect(result.preferredPct).toBe(50);
    expect(result.needsReview).toBe(false);
  });

  it("respects a configurable threshold", () => {
    const result = evaluateProfile(makeProfile({ masterElite: false }), criteria, { ...context, threshold: 50 });
    expect(result.status).toBe("strong");
  });

  it("flags a missing Required value for review as a Possible Match", () => {
    const result = evaluateProfile(makeProfile({ state: null }), criteria, context);
    expect(result.status).toBe("possible");
    expect(result.needsReview).toBe(true);
    expect(result.outcomes[stateInTexas.id]).toBe("missing");
  });

  it("is Not Currently Qualified when a Required criterion fails", () => {
    const result = evaluateProfile(makeProfile({ state: "CA" }), criteria, context);
    expect(result.status).toBe("ncq");
  });

  it("is Not Currently Qualified without a usable email", () => {
    const invalid = makeProfile({ credentialingEmail: "dana@@hartroofing.com" });
    expect(evaluateProfile(invalid, criteria, context).status).toBe("ncq");
    expect(evaluateProfile(makeProfile({ credentialingEmail: null }), criteria, context).status).toBe("ncq");
  });

  it("evaluates nested OR groups", () => {
    const gcOrRoofing = group("or", [
      rule({ source: { type: "field", fieldKey: "servicesGC" }, operator: "is", value: { kind: "boolean", value: true }, importance: "required" }),
      rule({ source: { type: "field", fieldKey: "servicesRoofing" }, operator: "is", value: { kind: "boolean", value: true }, importance: "required" }),
    ]);
    const tree = group("and", [gcOrRoofing, stateInTexas]);
    expect(evaluateProfile(makeProfile(), tree, context).status).toBe("strong");
    expect(evaluateProfile(makeProfile({ servicesRoofing: false }), tree, context).status).toBe("ncq");
  });

  it("supports is none of and client compliance keys", () => {
    const notCompliant = rule({
      source: { type: "field", fieldKey: "clientCompliance.CORE" },
      operator: "is_none_of",
      value: { kind: "list", values: ["Compliant"] },
      importance: "required",
    });
    const tree = group("and", [notCompliant]);
    expect(evaluateProfile(makeProfile(), tree, context).status).toBe("ncq");
    const expired = makeProfile({ clientCompliance: { CORE: "Expired" } });
    expect(evaluateProfile(expired, tree, context).status).toBe("strong");
  });

  it("counts missing Preferred values as met only with Include missing fields", () => {
    const incomplete = makeProfile({ yearFounded: null });
    const strict = evaluateProfile(incomplete, criteria, context);
    expect(strict.outcomes[tenYears.id]).toBe("missing");
    expect(strict.preferredPct).toBe(50);
    expect(strict.status).toBe("possible");

    const lenient = evaluateProfile(incomplete, criteria, { ...context, includeMissing: true });
    expect(lenient.preferredMet).toBe(2);
    expect(lenient.preferredAssumed).toBe(1);
    expect(lenient.preferredPct).toBe(100);
    expect(lenient.status).toBe("strong");
  });

  it("never counts a failed Preferred value or a missing Required value as met", () => {
    const lenient = { ...context, includeMissing: true };
    const failed = evaluateProfile(makeProfile({ masterElite: false }), criteria, lenient);
    expect(failed.preferredAssumed).toBe(0);
    expect(failed.status).toBe("possible");

    const missingRequired = evaluateProfile(makeProfile({ state: null }), criteria, lenient);
    expect(missingRequired.status).toBe("possible");
    expect(missingRequired.needsReview).toBe(true);
  });

  it("summarizes evaluations into buckets", () => {
    const profiles = [makeProfile(), makeProfile({ state: null }), makeProfile({ state: "CA" })];
    const summary = summarizeEvaluations(profiles.map((profile) => evaluateProfile(profile, criteria, context)));
    expect(summary).toMatchObject({ total: 3, strong: 1, possible: 1, ncq: 1, review: 1, requiredPass: 1 });
  });
});

describe("describeCriteriaText", () => {
  it("renders the logic as a readable sentence", () => {
    const tree = group("and", [group("or", [roofingSearch, stateInTexas]), masterElite]);
    const text = describeCriteriaText(tree, {
      searchBoxes: context.searchBoxes,
      fieldLabel: (key) => ({ state: "State/Province", masterElite: "Master Elite" })[key] ?? key,
    });
    expect(text).toBe(
      "(Roofing in Services Performed or Legal Company Name OR State/Province is any of TX, OK) AND Master Elite is Yes (preferred)",
    );
  });
});
