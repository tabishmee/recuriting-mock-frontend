import { DEFAULT_STRONG_THRESHOLD } from "@/config/constants";
import type { GeneralSettings, SearchBox, User } from "@/lib/types";

export const SEARCH_BOXES: SearchBox[] = [
  {
    id: "sb-roofing",
    name: "Roofing",
    description: "Roofers and exterior contractors, including storm repair.",
    terms: ["Roofing", "Roofer", "Re-roof", "Shingle"],
    fields: ["servicesPerformed", "legalCompanyName", "dba", "mscStrings"],
    updatedAt: "2026-10-02T14:12:00.000Z",
  },
  {
    id: "sb-gc",
    name: "General Contracting",
    description: "General contractors and remodelers.",
    terms: ["GC", "General Contracting", "General Contractor", "Construction"],
    fields: ["servicesPerformed", "legalCompanyName", "mscStrings"],
    updatedAt: "2026-09-18T10:40:00.000Z",
  },
  {
    id: "sb-water",
    name: "Water Mitigation",
    description: "Water extraction, drying and restoration.",
    terms: ["Water Mitigation", "Restoration", "Extraction", "Drying"],
    fields: ["servicesPerformed", "legalCompanyName", "mscStrings"],
    updatedAt: "2026-08-30T08:05:00.000Z",
  },
  {
    id: "sb-lionsbridge",
    name: "Lionsbridge network",
    description: "Profiles that work with Lionsbridge as initial or active client.",
    terms: ["Lionsbridge"],
    fields: ["initialClient", "activeClients"],
    updatedAt: "2026-10-12T16:20:00.000Z",
  },
];

export const USERS: User[] = [
  { id: "u-ava", name: "Ava Thompson", email: "ava.thompson@example.com", role: "admin", status: "active", lastActiveAt: "2026-10-28T08:55:00.000Z" },
  { id: "u-marcus", name: "Marcus Reed", email: "marcus.reed@example.com", role: "recruiter", status: "active", lastActiveAt: "2026-10-28T07:40:00.000Z" },
  { id: "u-priya", name: "Priya Nair", email: "priya.nair@example.com", role: "recruiter", status: "active", lastActiveAt: "2026-10-27T17:12:00.000Z" },
  { id: "u-jordan", name: "Jordan Ellis", email: "jordan.ellis@example.com", role: "recruiter", status: "active", lastActiveAt: "2026-10-26T13:30:00.000Z" },
  { id: "u-sam", name: "Sam Okafor", email: "sam.okafor@example.com", role: "viewer", status: "active", lastActiveAt: "2026-10-21T09:02:00.000Z" },
  { id: "u-lee", name: "Lee Park", email: "lee.park@example.com", role: "viewer", status: "invited", lastActiveAt: null },
];

/** The signed-in user in the mocked session. */
export const CURRENT_USER_ID = "u-ava";

export const GENERAL_SETTINGS: GeneralSettings = {
  strongMatchThreshold: DEFAULT_STRONG_THRESHOLD,
  defaultCampaignType: "recruiting",
  senderName: "ProfileGorilla Network Team",
  senderAddress: "campaigns@example.com",
};
