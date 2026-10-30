import { describe, expect, it } from "vitest";
import { PASSWORD_RULES } from "@/lib/schemas/auth";
import { generateTemporaryPassword, hashPassword, verifyPassword } from "./password";
import { clearFailedSignIns, isLockedOut, recordFailedSignIn } from "./rate-limit";
import { signSessionToken, verifySessionToken } from "./session-token";

describe("password hashing", () => {
  it("verifies the right password and rejects others", async () => {
    const hash = await hashPassword("RES@admin");
    expect(hash).not.toContain("RES@admin");
    expect(await verifyPassword("RES@admin", hash)).toBe(true);
    expect(await verifyPassword("res@admin", hash)).toBe(false);
    expect(await verifyPassword("RES@admin", "not-a-hash")).toBe(false);
  });

  it("salts every hash", async () => {
    expect(await hashPassword("same")).not.toBe(await hashPassword("same"));
  });

  it("generates temporary passwords that meet every rule", () => {
    for (let attempt = 0; attempt < 50; attempt += 1) {
      const password = generateTemporaryPassword();
      expect(password).toHaveLength(12);
      expect(PASSWORD_RULES.every((rule) => rule.test(password))).toBe(true);
    }
  });
});

describe("session tokens", () => {
  const secret = "test-secret";
  const payload = { sub: "u-admin", role: "admin" as const, mustChange: false, exp: Date.now() + 60_000 };

  it("round-trips a valid token", async () => {
    const token = await signSessionToken(payload, secret);
    expect(await verifySessionToken(token, secret)).toEqual(payload);
  });

  it("rejects tampering, a wrong secret and expiry", async () => {
    const token = await signSessionToken(payload, secret);
    const [, signature] = token.split(".");
    const forged = `${Buffer.from(JSON.stringify({ ...payload, role: "admin", sub: "u-other" })).toString("base64url")}.${signature}`;
    expect(await verifySessionToken(forged, secret)).toBeNull();
    expect(await verifySessionToken(token, "other-secret")).toBeNull();
    expect(await verifySessionToken(token, secret, payload.exp + 1)).toBeNull();
    expect(await verifySessionToken("garbage", secret)).toBeNull();
  });
});

describe("sign-in lockout", () => {
  it("locks an email after five failures and clears on success", () => {
    const email = "lockout@example.com";
    const start = Date.now();
    for (let attempt = 0; attempt < 5; attempt += 1) recordFailedSignIn(email, start);
    expect(isLockedOut(email, start)).toBe(true);
    expect(isLockedOut(email, start + 16 * 60_000)).toBe(false);
    recordFailedSignIn(email, start);
    clearFailedSignIns(email);
    expect(isLockedOut(email, start)).toBe(false);
  });
});
