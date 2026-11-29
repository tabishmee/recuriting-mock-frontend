import { describe, expect, it } from "vitest";
import { can, deniedMessage, PERMISSIONS, type Permission } from "./permissions";

// The contract's matrix, written out by hand so a change to PERMISSIONS has to be deliberate.
const MATRIX: Record<Permission, { admin: boolean; recruiter: boolean; viewer: boolean }> = {
  "campaigns.manage": { admin: true, recruiter: true, viewer: false },
  "email.send": { admin: true, recruiter: true, viewer: false },
  "results.export": { admin: true, recruiter: true, viewer: false },
  "presets.manage": { admin: true, recruiter: true, viewer: false },
  "searchBoxes.manage": { admin: true, recruiter: true, viewer: false },
  "sync.run": { admin: true, recruiter: true, viewer: false },
  "sync.schedule": { admin: true, recruiter: false, viewer: false },
  "content.manage": { admin: true, recruiter: false, viewer: false },
  "settings.manage": { admin: true, recruiter: false, viewer: false },
  "users.manage": { admin: true, recruiter: false, viewer: false },
};

describe("permissions", () => {
  it("covers exactly the contract's permission keys", () => {
    expect(Object.keys(PERMISSIONS).sort()).toEqual(Object.keys(MATRIX).sort());
  });

  it.each(Object.entries(MATRIX))("%s", (permission, roles) => {
    for (const [role, allowed] of Object.entries(roles)) {
      expect(can(role as keyof typeof roles, permission as Permission), `${role} → ${permission}`).toBe(allowed);
    }
  });

  it("denies everything without a role", () => {
    for (const permission of Object.keys(MATRIX) as Permission[]) {
      expect(can(null, permission)).toBe(false);
      expect(can(undefined, permission)).toBe(false);
    }
  });

  it("explains who may do it", () => {
    expect(deniedMessage("users.manage")).toBe("Only admins can manage the team.");
    expect(deniedMessage("results.export")).toBe("Only admins and recruiters can export results.");
  });
});
