import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";

// getCurrentUser outside Next: no request cache, cookies and redirects stubbed.
const mocks = vi.hoisted(() => ({ session: vi.fn(), readSession: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("react", async (original) => ({ ...(await original<typeof import("react")>()), cache: <T>(fn: T) => fn }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT ${url}`);
  },
}));
vi.mock("./session", () => ({ readSession: mocks.readSession }));
vi.mock("@/lib/api/users", () => ({ authApi: { session: mocks.session } }));

const { authorize, getCurrentUser, getViewer } = await import("./current-user");

const user = { id: "u-1", name: "Marcus Reed", email: "marcus@example.com", role: "recruiter", status: "active" };

beforeEach(() => {
  mocks.readSession.mockResolvedValue({ sub: "u-1", ver: 2, exp: Date.now() + 60_000 });
  mocks.session.mockResolvedValue(user);
});

describe("getCurrentUser", () => {
  it("confirms the cookie's user and version with the backend", async () => {
    await expect(getCurrentUser()).resolves.toMatchObject({ id: "u-1", role: "recruiter", sessionVersion: 2 });
    expect(mocks.session).toHaveBeenCalledWith("u-1", 2);
  });

  it("sends a missing session to the sign-in page", async () => {
    mocks.readSession.mockResolvedValue(null);
    await expect(getCurrentUser()).rejects.toThrow("REDIRECT /login");
  });

  it("sends a session the backend rejects to /signed-out, which clears the cookie", async () => {
    mocks.session.mockRejectedValue(new ApiError(401, "session_invalid", "Your session has ended."));
    await expect(getCurrentUser()).rejects.toThrow("REDIRECT /signed-out?reason=expired");
    mocks.session.mockRejectedValue(new ApiError(401, "session_invalid", "Removed", { reason: "revoked" }));
    await expect(getCurrentUser()).rejects.toThrow("REDIRECT /signed-out?reason=revoked");
  });

  it("sends someone with the default password to the Account page, which alone opens", async () => {
    mocks.session.mockResolvedValue({ ...user, role: "admin", usesDefaultPassword: true });
    await expect(getCurrentUser()).rejects.toThrow("REDIRECT /account?required=1");
    await expect(getCurrentUser({ allowDefaultPassword: true })).resolves.toMatchObject({ id: "u-1", usesDefaultPassword: true });
    await expect(getViewer()).resolves.toEqual({ id: "u-1", role: "admin" });
  });

  it("doesn't sign anyone out for an outage or a wrong API key", async () => {
    mocks.session.mockRejectedValue(new ApiError(503, "unreachable", "The API is unreachable"));
    await expect(getCurrentUser()).rejects.toBeInstanceOf(ApiError);
    mocks.session.mockRejectedValue(new ApiError(401, "unauthorized", "Missing or invalid API key"));
    await expect(getCurrentUser()).rejects.toMatchObject({ code: "unauthorized" });
  });
});

describe("authorize", () => {
  it("lets a permitted role through with the user", async () => {
    await expect(authorize("campaigns.manage")).resolves.toMatchObject({ ok: true, user: { id: "u-1" } });
  });

  it("refuses a role without the permission", async () => {
    await expect(authorize("users.manage")).resolves.toEqual({ ok: false, error: "Only admins can manage the team." });
  });

  it("refuses every action while the default password is in use, except the person's own account", async () => {
    mocks.session.mockResolvedValue({ ...user, role: "admin", usesDefaultPassword: true });
    await expect(authorize()).resolves.toEqual({ ok: false, error: "Change the default password first." });
    await expect(authorize("campaigns.manage")).resolves.toEqual({ ok: false, error: "Change the default password first." });
    await expect(authorize(undefined, { allowDefaultPassword: true })).resolves.toMatchObject({ ok: true, user: { id: "u-1" } });
  });

  it("reports an unreachable API as a message instead of throwing", async () => {
    mocks.session.mockRejectedValue(new ApiError(503, "unreachable", "down"));
    await expect(authorize()).resolves.toMatchObject({ ok: false });
  });
});

describe("getViewer", () => {
  it("exposes only the id and role, and never rejects", async () => {
    await expect(getViewer()).resolves.toEqual({ id: "u-1", role: "recruiter" });
    mocks.readSession.mockResolvedValue(null);
    await expect(getViewer()).resolves.toBeNull();
  });
});
