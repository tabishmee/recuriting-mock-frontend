/** Domain vocabularies shared by schemas and UI. */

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

export const DATA_ISSUES = {
  invalid_email: "Invalid email",
  missing_email: "Missing email",
  missing_phone: "Missing phone",
  missing_state: "Missing state",
  missing_year_founded: "Missing year founded",
  expired_cpl: "Expired CPL",
  flagged_values: "Flagged values",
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
  recruiter: "Create and run campaigns, send email, export results, manage presets and search boxes, and view email content.",
  viewer: "Read-only access to profiles, campaigns and email content.",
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
  { token: "interested_link", label: "Interested link" },
  { token: "not_interested_link", label: "Not interested link" },
] as const;

export const DEFAULT_PAGE_SIZE = 50;
export const MAX_CRITERIA_DEPTH = 3;
