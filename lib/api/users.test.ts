import { beforeEach, describe, expect, it, vi } from "vitest";

// Contract tests for the auth/users client: paths, actor headers and response shapes.
const { fetcher } = vi.hoisted(() => ({ fetcher: vi.fn<(url: URL, init: RequestInit & { headers: Headers }) => Promise<Response>>() }));
vi.mock("server-only", () => ({}));
vi.mock("./server", async () => {
  const { createApiClient } = await import("./client");
  return { api: createApiClient({ baseUrl: "http://api.test/api/v1", fetcher: ((url: URL, init: RequestInit & { headers: Headers }) => fetcher(url, init)) as typeof fetch }) };
});

const { authApi, usersApi } = await import("./users");

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const user = {
  id: "u-admin",
  name: "System Administrator",
  email: "admin@example.com",
  role: "admin",
  status: "active",
  avatarColor: "teal",
  lastActiveAt: null,
  lastSignInAt: "2026-11-29T08:00:00.000Z",
  invitedAt: null,
  invitedBy: null,
  inviteExpiresAt: null,
  passwordSetAt: "2026-11-01T08:00:00.000Z",
  usesDefaultPassword: true,
  revokedAt: null,
  revokedBy: null,
  createdAt: "2026-11-01T08:00:00.000Z",
};
const actor = { id: "u-admin", version: 4 };

const lastCall = () => {
  const [url, init] = fetcher.mock.calls.at(-1)!;
  return { url, init, body: init.body ? JSON.parse(String(init.body)) : undefined };
};

beforeEach(() => fetcher.mockReset());

describe("authApi", () => {
  it("signs in with the email, password and client IP", async () => {
    fetcher.mockResolvedValue(json({ data: { user, sessionVersion: 4 } }));
    const result = await authApi.signIn({ email: "admin@example.com", password: "RES@admin", ip: "10.0.0.1" });
    const { url, init, body } = lastCall();
    expect(url.pathname).toBe("/api/v1/auth/sign-in");
    expect(init.method).toBe("POST");
    expect(body).toEqual({ email: "admin@example.com", password: "RES@admin", ip: "10.0.0.1" });
    expect(result).toMatchObject({ sessionVersion: 4, user: { id: "u-admin", usesDefaultPassword: true } });
  });

  it("checks a session by user id and version", async () => {
    fetcher.mockResolvedValue(json({ data: user }));
    await authApi.session("u-admin", 4);
    expect(lastCall().url.search).toBe("?userId=u-admin&version=4");
  });

  it("turns a rejected session into an ApiError with its code", async () => {
    fetcher.mockResolvedValue(json({ error: { code: "session_invalid", message: "Your session has ended. Sign in again." } }, 401));
    await expect(authApi.session("u-admin", 3)).rejects.toMatchObject({ status: 401, code: "session_invalid" });
  });

  it("looks up a link token without putting it in the query", async () => {
    fetcher.mockResolvedValue(json({ data: { purpose: "invite", email: "lee@example.com", name: "Lee Park", role: "viewer", expiresAt: "2026-12-06T00:00:00.000Z" } }));
    await authApi.token("abc_DEF-123", "invite");
    expect(lastCall().url.pathname).toBe("/api/v1/auth/tokens/abc_DEF-123");
    expect(lastCall().url.search).toBe("?purpose=invite");
  });

  it("sends the actor headers for the signed-in person's own changes", async () => {
    fetcher.mockResolvedValue(json({ data: { sessionVersion: 5 } }));
    expect(await authApi.signOutEverywhere(actor)).toEqual({ sessionVersion: 5 });
    expect(lastCall().init.headers.get("x-actor-id")).toBe("u-admin");
    expect(lastCall().init.headers.get("x-actor-version")).toBe("4");

    fetcher.mockResolvedValue(json({ data: { ...user, avatarColor: "rose" } }));
    await authApi.updateProfile(actor, { avatarColor: "rose" });
    expect(lastCall()).toMatchObject({ init: { method: "PATCH" }, body: { avatarColor: "rose" } });
  });

  it("falls back for an avatar colour it doesn't know instead of failing", async () => {
    fetcher.mockResolvedValue(json({ data: { ...user, avatarColor: 42 } }));
    expect((await authApi.session("u-admin", 4)).avatarColor).toBeNull();
  });
});

describe("usersApi", () => {
  it("lists the team with filters, paging and per-status counts", async () => {
    fetcher.mockResolvedValue(json({ data: [user], meta: { page: 1, pageSize: 25, total: 1, totalPages: 1 }, counts: { all: 3, active: 1, invited: 1, revoked: 1 } }));
    const page = await usersApi.list(actor, { search: "ad", role: "admin", status: undefined, page: 1, pageSize: 25 });
    const { url, init } = lastCall();
    expect(url.pathname).toBe("/api/v1/users");
    expect(Object.fromEntries(url.searchParams)).toEqual({ search: "ad", role: "admin", page: "1", pageSize: "25" });
    expect(init.headers.get("x-actor-id")).toBe("u-admin");
    expect(page.counts).toEqual({ all: 3, active: 1, invited: 1, revoked: 1 });
  });

  it("invites without any password and returns how the email went", async () => {
    fetcher.mockResolvedValue(
      json({ data: { user: { ...user, id: "u-lee", status: "invited" }, delivery: "logged", inviteUrl: "http://localhost:3000/invite/tok", error: null } }, 201),
    );
    const result = await usersApi.invite(actor, { name: "Lee Park", email: "lee@example.com", role: "viewer" });
    expect(lastCall().body).toEqual({ name: "Lee Park", email: "lee@example.com", role: "viewer" });
    expect(result).toMatchObject({ delivery: "logged", inviteUrl: "http://localhost:3000/invite/tok" });
  });

  it("uses the contract's paths for each change", async () => {
    fetcher.mockImplementation(async () => json({ data: user }));
    await usersApi.revoke(actor, "u 1");
    expect(lastCall().url.pathname).toBe("/api/v1/users/u%201/revoke");
    await usersApi.restore(actor, "u1");
    expect(lastCall().url.pathname).toBe("/api/v1/users/u1/restore");
    await usersApi.update(actor, "u1", { role: "viewer" });
    expect(lastCall()).toMatchObject({ init: { method: "PATCH" }, body: { role: "viewer" } });

    fetcher.mockResolvedValue(new Response(null, { status: 204 }));
    await usersApi.cancelInvite(actor, "u1");
    expect(lastCall()).toMatchObject({ init: { method: "DELETE" } });
    expect(lastCall().url.pathname).toBe("/api/v1/users/u1");
  });

  it("surfaces the backend's refusal messages", async () => {
    fetcher.mockResolvedValue(json({ error: { code: "last_admin", message: "The team needs at least one active admin." } }, 409));
    await expect(usersApi.update(actor, "u-admin", { role: "viewer" })).rejects.toMatchObject({ status: 409, code: "last_admin" });
  });

  it("reads owner options and activity", async () => {
    fetcher.mockResolvedValue(json({ data: [{ id: "u-admin", name: "System Administrator", role: "admin", avatarColor: "teal" }] }));
    expect(await usersApi.options(actor)).toHaveLength(1);
    fetcher.mockResolvedValue(json({ data: [{ id: "e1", at: "2026-11-29T08:00:00.000Z", action: "signed_in", actorName: null, detail: null, ip: "10.0.0.1" }] }));
    expect(await usersApi.activity(actor, "u-admin", 30)).toEqual([
      { id: "e1", at: "2026-11-29T08:00:00.000Z", action: "signed_in", actorName: null, detail: null, ip: "10.0.0.1" },
    ]);
    expect(lastCall().url.search).toBe("?limit=30");
  });
});
