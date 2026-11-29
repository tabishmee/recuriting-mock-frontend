import { describe, expect, it, vi } from "vitest";
import { PASSWORD_RULES, newPasswordSchema } from "@/lib/schemas/auth";
import { MIN_SECRET_LENGTH, sessionSecret } from "./secret";
import { signSessionToken, verifySessionToken } from "./session-token";

describe("session tokens", () => {
  const secret = "test-secret";
  const payload = { sub: "u-admin", ver: 3, exp: Date.now() + 60_000 };
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");

  it("round-trips { sub, ver, exp } and carries no role", async () => {
    const token = await signSessionToken(payload, secret);
    const verified = await verifySessionToken(token, secret);
    expect(verified).toEqual(payload);
    expect(JSON.parse(Buffer.from(token.split(".")[0], "base64url").toString())).not.toHaveProperty("role");
  });

  it("rejects tampering, a wrong secret, expiry and junk", async () => {
    const token = await signSessionToken(payload, secret);
    const [, signature] = token.split(".");
    expect(await verifySessionToken(`${encode({ ...payload, sub: "u-other" })}.${signature}`, secret)).toBeNull();
    expect(await verifySessionToken(`${encode({ ...payload, ver: 4 })}.${signature}`, secret)).toBeNull();
    expect(await verifySessionToken(token, "other-secret")).toBeNull();
    expect(await verifySessionToken(token, secret, payload.exp + 1)).toBeNull();
    expect(await verifySessionToken(`${token}.extra`, secret)).toBeNull();
    expect(await verifySessionToken("garbage", secret)).toBeNull();
  });

  it("rejects an old-format cookie even when correctly signed", async () => {
    const legacy = encode({ sub: "u-admin", role: "admin", mustChange: false, exp: payload.exp });
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const signature = Buffer.from(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(legacy))).toString("base64url");
    expect(await verifySessionToken(`${legacy}.${signature}`, secret)).toBeNull();
  });

  it("refuses to sign a malformed payload", async () => {
    await expect(signSessionToken({ sub: "", ver: 1, exp: payload.exp }, secret)).rejects.toThrow();
  });
});

describe("session secret", () => {
  const strong = "s".repeat(MIN_SECRET_LENGTH);

  it("uses AUTH_SECRET in production when it's at least 32 characters", () => {
    expect(MIN_SECRET_LENGTH).toBe(32);
    expect(sessionSecret({ AUTH_SECRET: strong, NODE_ENV: "production" })).toBe(strong);
  });

  it("fails closed in production without a long enough AUTH_SECRET", () => {
    expect(() => sessionSecret({ NODE_ENV: "production" })).toThrow(/AUTH_SECRET/);
    expect(() => sessionSecret({ NODE_ENV: "production", AUTH_SECRET: "" })).toThrow(/AUTH_SECRET/);
    expect(() => sessionSecret({ NODE_ENV: "production", AUTH_SECRET: strong.slice(1) })).toThrow(/at least 32/);
  });

  it("uses AUTH_SECRET in development when set", () => {
    expect(sessionSecret({ AUTH_SECRET: "local", NODE_ENV: "development" })).toBe("local");
  });

  it("otherwise uses a random secret per process, never a fixed public one", () => {
    const secret = sessionSecret({ NODE_ENV: "development" });
    expect(secret).toMatch(/^[0-9a-f]{64}$/);
    expect(secret).not.toBe("res-development-only-secret-change-me");
    expect(sessionSecret({ NODE_ENV: "test" })).toBe(secret);
    expect(sessionSecret({})).toBe(secret);
  });

  it("keeps the development secret across module reloads (hot reload, proxy bundle)", async () => {
    const before = sessionSecret({ NODE_ENV: "development" });
    vi.resetModules();
    const reloaded = await import("./secret");
    expect(reloaded.sessionSecret({ NODE_ENV: "development" })).toBe(before);
  });

  it("signs in one module graph and verifies in another", async () => {
    const token = await signSessionToken({ sub: "u-1", ver: 1, exp: Date.now() + 60_000 }, sessionSecret({ NODE_ENV: "development" }));
    vi.resetModules();
    const proxySide = await import("./secret");
    expect(await verifySessionToken(token, proxySide.sessionSecret({ NODE_ENV: "development" }))).toMatchObject({ sub: "u-1" });
  });
});

describe("password rules", () => {
  it("match the backend: 8–128 characters with upper, lower and a digit", () => {
    expect(PASSWORD_RULES.map((rule) => rule.id)).toEqual(["length", "upper", "lower", "number"]);
    expect(newPasswordSchema.safeParse("Passw0rd").success).toBe(true);
    for (const weak of ["Pass0rd", "password1", "PASSWORD1", "Password", `Aa1${"x".repeat(126)}`]) {
      expect(newPasswordSchema.safeParse(weak).success).toBe(false);
    }
  });
});
