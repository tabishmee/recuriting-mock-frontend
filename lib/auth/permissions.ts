import type { Role } from "@/lib/types";

/** Who may do what. Mirrors the backend's role checks; the server re-checks every action. */
export const PERMISSIONS = {
  "campaigns.manage": ["admin", "recruiter"],
  "email.send": ["admin", "recruiter"],
  "results.export": ["admin", "recruiter"],
  "presets.manage": ["admin", "recruiter"],
  "searchBoxes.manage": ["admin", "recruiter"],
  "sync.run": ["admin", "recruiter"],
  "sync.schedule": ["admin"],
  "content.manage": ["admin"],
  "settings.manage": ["admin"],
  "users.manage": ["admin"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

/** The signed-in person as far as hiding controls goes. */
export type Viewer = { id: string; role: Role };

export function can(role: Role | null | undefined, permission: Permission): boolean {
  return Boolean(role) && (PERMISSIONS[permission] as readonly Role[]).includes(role as Role);
}

const ACTIONS: Record<Permission, string> = {
  "campaigns.manage": "change campaigns",
  "email.send": "send or change campaign email",
  "results.export": "export results",
  "presets.manage": "change filter presets",
  "searchBoxes.manage": "change search boxes",
  "sync.run": "start a sync",
  "sync.schedule": "change the sync schedule",
  "content.manage": "change email content",
  "settings.manage": "change settings",
  "users.manage": "manage the team",
};

/** "Only admins and recruiters can export results." */
export function deniedMessage(permission: Permission): string {
  const roles = PERMISSIONS[permission].map((role) => `${role}s`);
  return `Only ${roles.join(" and ")} can ${ACTIONS[permission]}.`;
}
