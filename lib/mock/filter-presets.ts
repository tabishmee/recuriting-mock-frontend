import type { FilterPreset } from "@/lib/types";
import { atLeast, createCriteriaFactory, list, none, yes } from "./criteria-factory";

const p1 = createCriteriaFactory("fp1");
const p2 = createCriteriaFactory("fp2");
const p3 = createCriteriaFactory("fp3");
const p4 = createCriteriaFactory("fp4");
const p5 = createCriteriaFactory("fp5");
const p6 = createCriteriaFactory("fp6");
const p7 = createCriteriaFactory("fp7");

/** Seed presets. Several match a seed campaign exactly, so "Used in" has something to show. */
export const FILTER_PRESETS: FilterPreset[] = [
  {
    id: "fp-tx-roofing",
    name: "Texas region roofers",
    description: "Roofers in TX, OK and LA who are active or onboarding. Prefers Master Elite, 5+ years and 10+ staff.",
    criteria: p1.group("and", [
      p1.box("sb-roofing"),
      p1.field("state", "is_any_of", list("TX", "OK", "LA")),
      p1.field("profileStatus", "is_any_of", list("Active", "Onboarding")),
      p1.field("masterElite", "is", yes, "preferred"),
      p1.field("yearsInBusiness", "gte", atLeast(5), "preferred"),
      p1.field("numberOfEmployees", "gte", atLeast(10), "preferred"),
    ]),
    createdBy: "u-marcus",
    createdAt: "2026-09-24T10:00:00.000Z",
    updatedAt: "2026-10-27T11:00:00.000Z",
  },
  {
    id: "fp-storm-ready",
    name: "Storm-ready crews",
    description: "Roofing or boardup crews carrying $1M+ GL. Prefers CORE contractors and Platinum Preferred.",
    criteria: p2.group("and", [
      p2.group("or", [p2.box("sb-roofing"), p2.field("servicesBoardupTarping", "is", yes)]),
      p2.field("glPolicyLimits", "gte", atLeast(1_000_000)),
      p2.field("activeClients", "is_any_of", list("CORE"), "preferred"),
      p2.field("platinumPreferred", "is", yes, "preferred"),
    ]),
    createdBy: "u-ava",
    createdAt: "2026-10-22T09:15:00.000Z",
    updatedAt: "2026-10-24T17:00:00.000Z",
  },
  {
    id: "fp-win-back",
    name: "Deactivated GC & roofing win-back",
    description: "Deactivated contractors who do GC or roofing work, ideally with Xactimate and a Level 2+ background check.",
    criteria: p3.group("and", [
      p3.field("profileStatus", "is_any_of", list("Deactivated")),
      p3.group("or", [p3.field("servicesGC", "is", yes), p3.field("servicesRoofing", "is", yes)]),
      p3.field("xactimateAddress", "is_not_empty", none, "preferred"),
      p3.field("backgroundCheckLevel", "is_any_of", list("Level 2", "Level 3"), "preferred"),
    ]),
    createdBy: "u-priya",
    createdAt: "2026-10-08T09:30:00.000Z",
    updatedAt: "2026-10-08T09:30:00.000Z",
  },
  {
    id: "fp-fl-water",
    name: "Florida water mitigation",
    description: "Onboarding profiles in Florida with water mitigation capability. Prefers MICA users.",
    criteria: p4.group("and", [
      p4.field("profileStatus", "is_any_of", list("Onboarding")),
      p4.box("sb-water"),
      p4.field("state", "is_any_of", list("FL")),
      p4.field("usesMica", "is", yes, "preferred"),
    ]),
    createdBy: "u-priya",
    createdAt: "2026-08-27T15:40:00.000Z",
    updatedAt: "2026-09-02T08:20:00.000Z",
  },
  {
    id: "fp-active-roofers",
    name: "Active roofers",
    description: "Every active profile that performs roofing work, nationwide.",
    criteria: p5.group("and", [p5.box("sb-roofing"), p5.field("profileStatus", "is_any_of", list("Active"))]),
    createdBy: "u-marcus",
    createdAt: "2026-09-10T10:00:00.000Z",
    updatedAt: "2026-09-10T10:00:00.000Z",
  },
  {
    id: "fp-lionsbridge-gaps",
    name: "Lionsbridge compliance gaps",
    description: "Lionsbridge contractors whose compliance is pending, non-compliant or expired.",
    criteria: p6.group("and", [
      p6.field("activeClients", "is_any_of", list("Lionsbridge")),
      p6.field("clientCompliance.Lionsbridge", "is_any_of", list("Pending", "Non-Compliant", "Expired")),
    ]),
    createdBy: "u-jordan",
    createdAt: "2026-10-12T14:05:00.000Z",
    updatedAt: "2026-10-13T09:45:00.000Z",
  },
  {
    id: "fp-large-established",
    name: "Large, established GCs",
    description: "General contractors with 25+ employees. Prefers 10+ years in business and $2M+ GL coverage.",
    criteria: p7.group("and", [
      p7.box("sb-gc"),
      p7.field("numberOfEmployees", "gte", atLeast(25)),
      p7.field("yearsInBusiness", "gte", atLeast(10), "preferred"),
      p7.field("glPolicyLimits", "gte", atLeast(2_000_000), "preferred"),
    ]),
    createdBy: "u-jordan",
    createdAt: "2026-10-18T11:30:00.000Z",
    updatedAt: "2026-10-26T16:10:00.000Z",
  },
];
