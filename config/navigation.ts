import { Building2, type LucideIcon } from "lucide-react";
import type { Permission } from "@/lib/auth/permissions";

/** `permission`: shown only to roles that have it. */
export type NavItem = { label: string; href: string; icon: LucideIcon; permission?: Permission };
export type NavGroup = { label: string; items: NavItem[] };

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Workspace",
    items: [{ label: "Profiles", href: "/profiles", icon: Building2 }],
  },
];

/** Labels that depend on the parent segment, e.g. "new" under presets vs. campaigns. */
export const SCOPED_SEGMENT_LABELS: Record<string, Record<string, string>> = {
  "filter-presets": { new: "New preset" },
};

/** Human labels for URL segments, used by the breadcrumbs. */
export const SEGMENT_LABELS: Record<string, string> = {
  overview: "Overview",
  profiles: "Profiles",
  campaigns: "Campaigns",
  new: "New campaign",
  edit: "Edit",
  results: "Results",
  criteria: "Criteria",
  content: "Content",
  logs: "Logs",
  email: "Email",
  "search-boxes": "Search Boxes",
  "filter-presets": "Filter Presets",
  templates: "Email Templates",
  questions: "Question Sets",
  "drip-timing": "Drip Timing",
  "sync-logs": "Sync & Logs",
  settings: "Settings",
  general: "General",
  "users-roles": "Users & Roles",
  fields: "Field Library",
  account: "Account",
};

export const CONTENT_TABS = [
  { label: "Email Templates", href: "/content/templates" },
  { label: "Question Sets", href: "/content/questions" },
  { label: "Drip Timing", href: "/content/drip-timing" },
];

export const SETTINGS_TABS = [
  { label: "General", href: "/settings/general" },
  { label: "Users & Roles", href: "/settings/users-roles" },
  { label: "Field Library", href: "/settings/fields" },
];
