import {
  Activity,
  Boxes,
  Building2,
  LayoutDashboard,
  Mail,
  Megaphone,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { label: string; href: string; icon: LucideIcon };
export type NavGroup = { label: string; items: NavItem[] };

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Workspace",
    items: [
      { label: "Overview", href: "/overview", icon: LayoutDashboard },
      { label: "Profiles", href: "/profiles", icon: Building2 },
      { label: "Campaigns", href: "/campaigns", icon: Megaphone },
    ],
  },
  {
    label: "Configure",
    items: [
      { label: "Search Boxes", href: "/search-boxes", icon: Boxes },
      { label: "Content", href: "/content/templates", icon: Mail },
    ],
  },
  {
    label: "System",
    items: [
      { label: "Sync & Logs", href: "/sync-logs", icon: Activity },
      { label: "Settings", href: "/settings/general", icon: Settings },
    ],
  },
];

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
  "search-boxes": "Search Boxes",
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
