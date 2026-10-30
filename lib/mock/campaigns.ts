import type { Campaign, CriteriaTemplate } from "@/lib/types";
import { atLeast, createCriteriaFactory, list, none, onDate, yes } from "./criteria-factory";

const c1 = createCriteriaFactory("c1");
const c2 = createCriteriaFactory("c2");
const c3 = createCriteriaFactory("c3");
const c4 = createCriteriaFactory("c4");
const c5 = createCriteriaFactory("c5");
const c6 = createCriteriaFactory("c6");

type Seed = Omit<Campaign, "templateId" | "questionSetId" | "dripSequenceId" | "strongThreshold"> &
  Partial<Pick<Campaign, "templateId" | "questionSetId" | "dripSequenceId" | "strongThreshold">>;

const SEEDS: Seed[] = [
  {
    id: "cmp-tx-roofing",
    name: "Texas Region Roofing Recruitment",
    type: "recruiting",
    status: "active",
    ownerId: "u-marcus",
    startDate: "2026-10-01",
    endDate: "2026-12-15",
    targetCount: 120,
    description: "Grow roofing coverage across TX, OK and LA ahead of the winter storm season.",
    criteria: c1.group("and", [
      c1.box("sb-roofing"),
      c1.field("state", "is_any_of", list("TX", "OK", "LA")),
      c1.field("profileStatus", "is_any_of", list("Active", "Onboarding")),
      c1.field("masterElite", "is", yes, "preferred"),
      c1.field("yearsInBusiness", "gte", atLeast(5), "preferred"),
      c1.field("numberOfEmployees", "gte", atLeast(10), "preferred"),
    ]),
    createdAt: "2026-09-26T15:02:00.000Z",
    updatedAt: "2026-10-27T11:20:00.000Z",
    lastRunAt: "2026-10-28T07:15:00.000Z",
  },
  {
    id: "cmp-reactivate",
    name: "Re-activate Deactivated GC & Roofing",
    type: "recruiting",
    status: "active",
    ownerId: "u-priya",
    startDate: "2026-10-10",
    endDate: "2026-11-30",
    targetCount: 200,
    description: "Win back deactivated contractors who perform GC or roofing work.",
    criteria: c2.group("and", [
      c2.field("profileStatus", "is_any_of", list("Deactivated")),
      c2.group("or", [c2.field("servicesGC", "is", yes), c2.field("servicesRoofing", "is", yes)]),
      c2.field("xactimateAddress", "is_not_empty", none, "preferred"),
      c2.field("backgroundCheckLevel", "is_any_of", list("Level 2", "Level 3"), "preferred"),
    ]),
    createdAt: "2026-10-08T09:44:00.000Z",
    updatedAt: "2026-10-25T16:01:00.000Z",
    lastRunAt: "2026-10-27T22:00:00.000Z",
  },
  {
    id: "cmp-lionsbridge-compliance",
    name: "Lionsbridge Compliance Refresh",
    type: "compliance_outreach",
    status: "active",
    ownerId: "u-jordan",
    startDate: "2026-10-15",
    endDate: "2026-11-15",
    targetCount: 300,
    description: "Ask Lionsbridge contractors with pending or lapsed compliance to update documents.",
    criteria: c3.group("and", [
      c3.field("activeClients", "is_any_of", list("Lionsbridge")),
      c3.field("clientCompliance.Lionsbridge", "is_any_of", list("Pending", "Non-Compliant", "Expired")),
      c3.field("cplExpDate", "before", onDate("2026-12-31"), "preferred"),
    ]),
    createdAt: "2026-10-14T12:10:00.000Z",
    updatedAt: "2026-10-20T10:00:00.000Z",
    lastRunAt: "2026-10-26T06:30:00.000Z",
  },
  {
    id: "cmp-fl-water",
    name: "Florida Water Mitigation Onboarding",
    type: "onboarding_matching",
    status: "paused",
    ownerId: "u-priya",
    startDate: "2026-09-01",
    endDate: "2026-11-01",
    targetCount: 80,
    description: "Match onboarding profiles with water mitigation capability to open Florida territories.",
    criteria: c4.group("and", [
      c4.field("profileStatus", "is_any_of", list("Onboarding")),
      c4.box("sb-water"),
      c4.field("state", "is_any_of", list("FL")),
      c4.field("usesMica", "is", yes, "preferred"),
    ]),
    createdAt: "2026-08-28T13:00:00.000Z",
    updatedAt: "2026-10-05T09:12:00.000Z",
    lastRunAt: "2026-10-05T09:15:00.000Z",
  },
  {
    id: "cmp-core-storm",
    name: "CORE Storm Response Requirement",
    type: "client_requirement_search",
    status: "draft",
    ownerId: "u-ava",
    startDate: "2026-11-01",
    endDate: "2026-12-31",
    targetCount: 50,
    strongThreshold: 60,
    description: "CORE needs storm-ready roofing and boardup crews with $1M+ GL coverage.",
    criteria: c5.group("and", [
      c5.group("or", [c5.box("sb-roofing"), c5.field("servicesBoardupTarping", "is", yes)]),
      c5.field("glPolicyLimits", "gte", atLeast(1_000_000)),
      c5.field("activeClients", "is_any_of", list("CORE"), "preferred"),
      c5.field("platinumPreferred", "is", yes, "preferred"),
    ]),
    createdAt: "2026-10-24T17:30:00.000Z",
    updatedAt: "2026-10-27T08:45:00.000Z",
    lastRunAt: null,
  },
  {
    id: "cmp-se-roofing-q2",
    name: "Q2 Southeast Roofing Recruiting",
    type: "recruiting",
    status: "completed",
    ownerId: "u-marcus",
    startDate: "2026-04-01",
    endDate: "2026-06-30",
    targetCount: 150,
    description: "Spring recruiting push for roofers in GA, NC and SC.",
    criteria: c6.group("and", [
      c6.field("servicesRoofing", "is", yes),
      c6.field("state", "is_any_of", list("GA", "NC", "SC")),
      c6.field("profileStatus", "is_none_of", list("Do Not Contact")),
      c6.field("masterElite", "is", yes, "preferred"),
    ]),
    createdAt: "2026-03-20T10:00:00.000Z",
    updatedAt: "2026-07-01T09:00:00.000Z",
    lastRunAt: "2026-06-28T05:00:00.000Z",
  },
];

const CONTENT_BY_TYPE: Record<Campaign["type"], Pick<Campaign, "templateId" | "questionSetId" | "dripSequenceId">> = {
  recruiting: { templateId: "tpl-roofing", questionSetId: "qs-roofing", dripSequenceId: "drip-standard" },
  compliance_outreach: { templateId: "tpl-gc-roofing", questionSetId: "qs-compliance", dripSequenceId: "drip-urgent" },
  onboarding_matching: { templateId: "tpl-gc-only", questionSetId: "qs-gc", dripSequenceId: "drip-standard" },
  client_requirement_search: { templateId: "tpl-gc-roofing", questionSetId: "qs-roofing", dripSequenceId: "drip-standard" },
};

export const CAMPAIGNS: Campaign[] = SEEDS.map((seed) => ({
  strongThreshold: null,
  ...CONTENT_BY_TYPE[seed.type],
  ...seed,
}));

const t1 = createCriteriaFactory("tpl1");
const t2 = createCriteriaFactory("tpl2");

export const CRITERIA_TEMPLATES: CriteriaTemplate[] = [
  {
    id: "ct-roofing-active",
    name: "Active roofers",
    criteria: t1.group("and", [t1.box("sb-roofing"), t1.field("profileStatus", "is_any_of", list("Active"))]),
    createdAt: "2026-09-10T10:00:00.000Z",
  },
  {
    id: "ct-deactivated-gc-roofing",
    name: "Deactivated GC or roofing",
    criteria: t2.group("and", [
      t2.field("profileStatus", "is_any_of", list("Deactivated")),
      t2.group("or", [t2.field("servicesGC", "is", yes), t2.field("servicesRoofing", "is", yes)]),
    ]),
    createdAt: "2026-10-08T09:30:00.000Z",
  },
];
