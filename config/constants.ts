/** Domain vocabularies shared by schemas, mock data and UI. */

export const CLIENTS = [
  "BrightServ",
  "Contractor Connection",
  "CORE",
  "Eberl",
  "Fortified",
  "HOMEE",
  "Lionsbridge",
  "Preferred Repair",
  "Security First",
] as const;

export const PROFILE_STATUSES = [
  "Active",
  "Onboarding",
  "Deactivated",
  "Non-Completer",
  "Do Not Contact",
  "Pending Review",
] as const;

export const SERVICES = [
  "GC",
  "Water Mitigation",
  "Roofing",
  "Boardup & Tarping",
  "Contents",
  "Fire & Smoke",
  "Mold",
  "Plumbing",
  "Tree Removal",
] as const;

export const COMPLIANCE_STATUSES = ["Compliant", "Pending", "Non-Compliant", "Expired"] as const;
export const INSURANCE_STATUSES = ["Verified", "Pending", "Expired", "Missing"] as const;
export const BACKGROUND_CHECK_LEVELS = ["Level 1", "Level 2", "Level 3"] as const;
export const PROFILE_GROUPS = ["Residential", "Commercial", "Storm Response", "Specialty"] as const;
export const COUNTRIES = ["US", "CAN"] as const;

export const US_STATES = [
  "AL", "AR", "AZ", "CA", "CO", "FL", "GA", "IA", "IL", "IN", "KS", "KY", "LA", "MD",
  "MI", "MN", "MO", "MS", "NC", "NE", "NJ", "NY", "OH", "OK", "PA", "SC", "TN", "TX",
  "VA", "WA", "WI",
] as const;
export const CAN_PROVINCES = ["AB", "BC", "MB", "ON", "QC"] as const;
export const REGIONS = [...US_STATES, ...CAN_PROVINCES] as const;

export const DATA_ISSUES = {
  invalid_email: "Invalid email",
  missing_email: "Missing email",
  missing_phone: "Missing phone",
  missing_state: "Missing state",
  missing_year_founded: "Missing year founded",
  expired_cpl: "Expired CPL",
} as const;

export const MATCH_STATUSES = {
  strong: "Strong Match",
  possible: "Possible Match",
  ncq: "Not Currently Qualified",
} as const;

export const CAMPAIGN_STATUSES = {
  draft: "Draft",
  active: "Active",
  paused: "Paused",
  completed: "Completed",
} as const;

export const RUN_TYPES = { sync: "Sync", matching: "Matching" } as const;

export const RUN_STATUSES = {
  succeeded: "Succeeded",
  partial: "Completed with errors",
  failed: "Failed",
} as const;

export const ROLES = {
  admin: "Admin",
  recruiter: "Recruiter",
  viewer: "Viewer",
} as const;

export const ROLE_DESCRIPTIONS: Record<keyof typeof ROLES, string> = {
  admin: "Full access, including settings, users and content.",
  recruiter: "Create and run campaigns, export results.",
  viewer: "Read-only access to profiles and campaigns.",
};

export const ROLE_OPTIONS = (Object.keys(ROLES) as (keyof typeof ROLES)[]).map((role) => ({
  value: role,
  label: ROLES[role],
  description: ROLE_DESCRIPTIONS[role],
}));

export const MERGE_FIELDS = [
  { token: "poc_name", label: "POC name" },
  { token: "company_name", label: "Company name" },
  { token: "city", label: "City" },
  { token: "state", label: "State" },
  { token: "campaign_name", label: "Campaign name" },
  { token: "sender_name", label: "Sender name" },
  { token: "response_link", label: "Response link" },
] as const;

export const DEFAULT_PAGE_SIZE = 50;
export const DEFAULT_STRONG_THRESHOLD = 70;
export const MAX_CRITERIA_DEPTH = 3;
