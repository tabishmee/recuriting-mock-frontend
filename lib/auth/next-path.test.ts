import { describe, expect, it } from "vitest";
import { HOME_PATH } from "@/config/auth";
import { safeNextPath } from "./next-path";

describe("safeNextPath", () => {
  it("keeps same-site paths with their query and hash", () => {
    expect(safeNextPath("/campaigns?tab=1")).toBe("/campaigns?tab=1");
    expect(safeNextPath("/profiles/p-1#licenses")).toBe("/profiles/p-1#licenses");
    expect(safeNextPath("/profiles?q=a%2Fb")).toBe("/profiles?q=a%2Fb");
    expect(safeNextPath("/campaigns/./c-1/../c-2")).toBe("/campaigns/c-2");
  });

  it("falls back to the home page when there's nothing to return to", () => {
    expect(safeNextPath(undefined)).toBe(HOME_PATH);
    expect(safeNextPath(null)).toBe(HOME_PATH);
    expect(safeNextPath("")).toBe(HOME_PATH);
  });

  it("refuses every way of pointing at another site", () => {
    const attacks = [
      "/\t/evil.com",
      "/\n/evil.com",
      "/\r/evil.com",
      "/\\evil.com",
      "\\\\evil.com",
      "//evil.com",
      "///evil.com",
      "https://evil.com",
      "http:/evil.com",
      "javascript:alert(1)",
      "evil.com",
      "/%2F%2Fevil.com",
      "/%5Cevil.com",
      "/\u0000/evil.com",
    ];
    for (const next of attacks) expect(safeNextPath(next), JSON.stringify(next)).toBe(HOME_PATH);
  });

  it("never returns to a sign-in, password or sign-out page", () => {
    for (const next of ["/login", "/login?next=/x", "/LOGIN/", "/signed-out?reason=revoked", "/forgot-password", "/reset-password/abc", "/invite/abc", "/invite", "/campaigns/../login"]) {
      expect(safeNextPath(next), next).toBe(HOME_PATH);
    }
  });
});
