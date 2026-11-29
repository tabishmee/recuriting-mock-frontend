import { describe, expect, it } from "vitest";
import { isPublicPath } from "./auth";

describe("public paths", () => {
  it("opens sign-in, password help, invite links and the sign-out step", () => {
    for (const path of ["/login", "/forgot-password", "/reset-password/abc123", "/invite/abc123", "/signed-out"]) {
      expect(isPublicPath(path), path).toBe(true);
    }
  });

  it("keeps everything else behind sign-in", () => {
    for (const path of ["/", "/overview", "/account", "/settings/users-roles", "/reset-password", "/invite", "/login/extra", "/invitee", "/api/campaigns/1/export"]) {
      expect(isPublicPath(path), path).toBe(false);
    }
  });
});
